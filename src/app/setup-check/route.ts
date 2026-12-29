import { property } from "@/content/property";
import { createClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseSecretKey, supabaseUrl } from "@/lib/env";
import { emailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

/** Plain-text checklist of the site's settings. Shows no secret values. */
export async function GET() {
  const lines: string[] = [];
  const ok = (good: boolean, label: string, fix = "") => lines.push(`${good ? "OK  " : "FIX "} ${label}${!good && fix ? `  ->  ${fix}` : ""}`);

  const rawUrl = process.env.SUPABASE_URL?.trim() ?? "";
  const url = supabaseUrl();
  const pub = supabasePublishableKey();
  const secret = supabaseSecretKey();

  ok(Boolean(url), "SUPABASE_URL is set", "add it in Netlify environment variables");
  if (url) {
    ok(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url), `SUPABASE_URL looks like a Supabase project (${new URL(url).host})`, "use the Project URL from Supabase > Project Settings > Data API");
    if (rawUrl.replace(/\/+$/, "") !== url) lines.push(`     note: SUPABASE_URL has extra text after the domain; the site ignores it, but you can trim it to ${url}`);
  }
  ok(Boolean(pub), "SUPABASE_PUBLISHABLE_KEY is set", "copy the publishable key from Supabase > Project Settings > API Keys");
  if (pub) ok(pub.startsWith("sb_publishable_") || pub.startsWith("eyJ"), "SUPABASE_PUBLISHABLE_KEY looks right", "it should start with sb_publishable_");
  ok(Boolean(secret), "SUPABASE_SECRET_KEY is set", "copy a secret key from Supabase > Project Settings > API Keys");
  if (secret) ok(secret.startsWith("sb_secret_") || secret.startsWith("eyJ"), "SUPABASE_SECRET_KEY looks right", "it should start with sb_secret_ (not the publishable key)");

  if (url && secret) {
    const db = createClient(url, secret, { auth: { persistSession: false } });
    for (const table of ["units", "specials", "leads", "lead_activity"]) {
      const { error, status } = await db.from(table).select("id").limit(1);
      const detail = error ? [error.code, error.message].filter(Boolean).join(" ") || `HTTP ${status}` : "";
      const hint = error?.code === "42501" || status === 401 || status === 403
        ? "the database blocks the site's key: run the GRANT lines at the end of supabase/schema.sql"
        : "did supabase/schema.sql run?";
      ok(!error, `database table "${table}" is reachable`, error ? `${detail} (${hint})` : "");
    }
    const { error: aErr } = await db.from("leads").select("archived_at").limit(1);
    ok(!aErr, "leads can be archived", 'run this in Supabase > SQL Editor: alter table leads add column if not exists archived_at timestamptz; notify pgrst, \'reload schema\';');
    const { data: buckets, error: bErr } = await db.storage.listBuckets();
    ok(!bErr && Boolean(buckets?.some((b) => b.id === "unit-photos")), 'photo storage bucket "unit-photos" exists', "re-run supabase/schema.sql");
  }

  if (url && pub) {
    const g = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: pub }, cache: "no-store" }).then((r) => r.json()).catch(() => null);
    lines.push(`${g?.external?.google ? "OK " : "-- "}  "Sign in with Google" is ${g?.external?.google ? "on" : "off (optional: turn on Google under Supabase > Authentication > Sign In / Providers)"}`);
  }
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  ok(admins.length > 0, `ADMIN_EMAILS lists ${admins.length} team member(s)`, "add the team's emails, comma separated");
  ok(emailConfigured(), "lead alert email (SMTP) is set up", "optional for now: add SMTP_* variables to get lead emails");
  ok(Boolean(process.env.LEAD_ALERT_EMAILS), "LEAD_ALERT_EMAILS is set", "optional for now: who gets new-lead emails");
  ok(Boolean(property.bookingUrl), "showing calendar link is set", "add NEXT_PUBLIC_BOOKING_URL (Yolanda's booking page link)");

  return new Response(`Aspen Grove site setup check\n\n${lines.join("\n")}\n`, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}
