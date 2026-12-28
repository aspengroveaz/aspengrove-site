-- Aspen Grove leasing site: database schema.
-- Run once in Supabase dashboard > SQL Editor > New query > paste > Run.
-- Safe to re-run: every statement checks whether its object already exists.

create extension if not exists pgcrypto;

-- Apartments shown on the site ------------------------------------------------
create table if not exists units (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,              -- used in the page address, e.g. /units/unit-12
  name text not null,                     -- e.g. "Unit 12"
  beds int not null default 1,            -- 0 = studio
  baths numeric(3,1) not null default 1,
  sqft int,
  rent int,                               -- monthly rent in whole dollars
  deposit int,
  available_on date,                      -- blank = available now
  status text not null default 'available'
    check (status in ('available', 'coming_soon', 'leased')),
  is_public boolean not null default false, -- hidden until someone turns it on
  description text,
  features text[] not null default '{}',
  photos text[] not null default '{}',    -- public photo URLs, first one is the cover
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Move-in specials. At most one is active; each lead records which one it saw.
create table if not exists specials (
  id uuid primary key default gen_random_uuid(),
  headline text not null,                 -- e.g. "$250 off your first month"
  details text,
  fine_print text,
  is_active boolean not null default false,
  ends_on date,                           -- hidden from the site after this date
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists specials_one_active on specials (is_active) where is_active;

-- Showing requests from the website ---------------------------------------------
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  phone text not null,                    -- digits only, 10 digits
  email text,
  move_in_date date,
  unit_id uuid references units(id) on delete set null,
  unit_label text,                        -- snapshot of the unit name at the time
  -- where the lead came from
  source text,                            -- banner, facebook, zillow, craigslist, google, direct ...
  medium text,
  campaign text,
  referrer text,
  landing_path text,
  -- which special they saw
  special_id uuid references specials(id) on delete set null,
  special_headline text,
  -- consent shown next to the form when they submitted
  contact_consent boolean not null default true,
  consent_text text,
  -- pipeline
  status text not null default 'new'
    check (status in ('new', 'contacted', 'showing_scheduled', 'showing_completed',
                      'applied', 'leased', 'lost')),
  showing_at timestamptz,
  last_contacted_at timestamptz
);
-- Added 12/27/2026: archive leads (spam, duplicates) without deleting them
alter table leads add column if not exists archived_at timestamptz;
create index if not exists leads_created_at_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);

-- Notes and status changes on a lead, newest first in the admin
create table if not exists lead_activity (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  author text,                            -- email of the team member
  kind text not null default 'note' check (kind in ('note', 'status', 'system')),
  body text not null
);
create index if not exists lead_activity_lead_idx on lead_activity (lead_id, created_at desc);

-- Keep updated_at current
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists units_updated_at on units;
create trigger units_updated_at before update on units for each row execute function set_updated_at();
drop trigger if exists specials_updated_at on specials;
create trigger specials_updated_at before update on specials for each row execute function set_updated_at();
drop trigger if exists leads_updated_at on leads;
create trigger leads_updated_at before update on leads for each row execute function set_updated_at();

-- Lock every table down. The website talks to the database only from the server
-- with the secret key, so the public key can read or write nothing directly.
alter table units enable row level security;
alter table specials enable row level security;
alter table leads enable row level security;
alter table lead_activity enable row level security;

-- Public bucket for unit photos (uploads happen server-side with the secret key)
insert into storage.buckets (id, name, public)
values ('unit-photos', 'unit-photos', true)
on conflict (id) do nothing;

-- Let the server's secret key (service_role) use the tables. Supabase adds these
-- automatically only if "Grant API access to new tables" was on when the
-- project was created. The public keys (anon, authenticated) get nothing.
grant usage on schema public to service_role;
grant select, insert, update, delete on units, specials, leads, lead_activity to service_role;
revoke all on units, specials, leads, lead_activity from anon, authenticated;
notify pgrst, 'reload schema';
