# Aspen Grove leasing website

The leasing site for Aspen Grove Apartments (Tucson, AZ) at **aspengroveaz.com**.

- **Public site:** home page, current move-in special, available units, unit pages, amenities,
  call/text buttons, and a short showing-request form. After submitting, visitors land on a
  thank-you page with Yolanda's Google Calendar booking page so they can book on the spot.
- **Lead capture:** each request is saved with where it came from (banner QR, Facebook, Zillow,
  Craigslist, Google, direct) and which special it saw. Andrew, Aaron and Yolanda get an email alert.
- **Team admin** (`/admin`): leads list with status, notes, a red flag on leads with no showing
  after 24 hours, a "copy text message" button to paste into Google Voice, and editors for units,
  photos and the move-in special.

Not in v1 on purpose: automated texting (Google Voice has no API), A/B testing, and tenant or lease
management (that stays in Google Drive). The database leaves room to add them later.

Stack: Next.js 16 · Supabase (database, team logins, photo storage) · Netlify (hosting, free plan) · Gmail SMTP
(alert emails).

---

## Launch checklist

### 1. Supabase (free): database, logins, photos
1. Create an account at supabase.com and a new project named `aspengrove` (region: West US).
2. **SQL Editor → New query →** paste all of [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
3. **Authentication → Users → Add user → Create new user** for Andrew, Aaron and Yolanda
   (email + password, tick *Auto Confirm User*). These are the admin logins.
4. **Project Settings → API Keys:** copy the Project URL, the publishable key and a secret key
   for step 3.

> The free plan pauses a project after a week with very little database activity. Normal site
> traffic keeps it awake; if it ever pauses, click *Restore* in the dashboard.

### 2. Email alerts (free with Google Workspace)
1. Pick the mailbox that sends alerts, e.g. `leasing@aspengroveaz.com` (any existing Workspace user works).
2. Turn on 2-Step Verification for that account, then create an **App Password**
   (Google Account → Security → App passwords). Use it as `SMTP_PASS`.
   If App Passwords are missing, a Workspace admin must allow them in the Admin console.

### 3. Yolanda's booking page (Google Calendar)
1. In Yolanda's Google Calendar: **Create → Appointment schedule**. Title "Aspen Grove showing",
   30-minute slots, her available hours, a buffer between showings, and ask for name + phone.
2. Open the booking page **Options → Sharing options → Website embed → Inline booking page**, and
   copy the `src="..."` address from the code. Use it as `NEXT_PUBLIC_BOOKING_URL`.
   Yolanda changes her hours in Google Calendar any time; the site picks it up automatically.

### 4. Netlify: hosting (free plan)
Netlify's free plan allows business sites but can't connect to a *private organization* GitHub repo,
so the repo is either public or deployed by a GitHub Action (see the PR thread for which).
1. Sign up at netlify.com with GitHub.
2. **Add new project → Import an existing project → GitHub →** pick `aspengrove-site`.
   Netlify reads `netlify.toml`; leave the build settings as they are.
3. **Project configuration → Environment variables:** add the variables below. To redeploy after changing them, push any commit to the deployed branch (or use **Deploys → Trigger deploy** if your Netlify view shows it).
4. Previews: every pull request gets its own preview link automatically. To preview a branch, add it under
   **Project configuration → Build & deploy → Branches and deploy contexts → Branch deploys**.

The free plan has 300 credits a month; a small leasing site uses a fraction of that. If it ever runs out,
Netlify pauses the site until the next month rather than charging, and emails at 50/75/100%.

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `SUPABASE_SECRET_KEY` | Supabase secret key (keep private) |
| `ADMIN_EMAILS` | Andrew's, Aaron's and Yolanda's emails, comma separated |
| `SMTP_HOST` / `SMTP_PORT` | `smtp.gmail.com` / `465` |
| `SMTP_USER` / `SMTP_PASS` | the sending mailbox / its App Password |
| `ALERT_FROM` | `Aspen Grove Website <leasing@aspengroveaz.com>` |
| `LEAD_ALERT_EMAILS` | who gets new-lead emails, comma separated |
| `NEXT_PUBLIC_SITE_URL` | `https://aspengroveaz.com` |
| `NEXT_PUBLIC_PROPERTY_PHONE` | the Google Voice number, digits only |
| `NEXT_PUBLIC_BOOKING_URL` | booking page embed address from step 3 |

`NEXT_PUBLIC_*` values are baked in when the site builds: after changing one, redeploy.

### 5. Domain: aspengroveaz.com
1. Netlify project → **Domain management → Add a domain →** `aspengroveaz.com` (it adds `www` too).
2. Netlify shows the DNS records to create (usually an `A` record for the bare domain and a `CNAME` for `www`).
   Add them where the domain's DNS is managed (Google Domains moved to Squarespace; check there or
   at the registrar). **Leave the MX and other Google Workspace records alone** so email keeps working.
3. HTTPS turns on automatically once DNS has updated (minutes to a few hours).

### 6. Content (before going live)
- [`src/content/property.ts`](src/content/property.ts): tagline and amenities. The amenities came
  from old rental listings and are marked with their source; confirm each or delete it.
- Hero photo: save as `public/photos/hero.jpg` and set `heroImage: "/photos/hero.jpg"`.
- In `/admin/units`: add each available unit with rent, photos and *Show on website* ticked.
- In `/admin/special`: set the current move-in special (or none).

### 7. Test before announcing
- Submit the form on your phone. Check the lead appears in `/admin`, the alert email arrives, and
  the thank-you page shows the booking calendar.
- Visit `aspengroveaz.com/qr`, submit again, and check the lead's source says *banner*.

---

## Marketing links (each tags leads by source)

| Use on | Link |
| --- | --- |
| Building banner QR code | `aspengroveaz.com/qr` |
| Facebook posts / page | `aspengroveaz.com/fb` (paid ads: `/go/facebook-ad`) |
| Zillow listing | `aspengroveaz.com/z` |
| Craigslist posts | `aspengroveaz.com/cl` |
| Flyers | `aspengroveaz.com/go/flyer` |

Any `/go/<name>` link works and records `<name>` as the source. Standard `?utm_source=` links work too.

## Daily use (for Yolanda)
1. A new-lead email arrives. Most people book straight from the thank-you page.
2. Open **Leads → Needs follow-up**. Anyone with a red *No showing* flag hasn't booked after 24 hours.
3. Tap **Call**, or **Copy text message** and paste it into Google Voice. Then tap **Log follow-up**.
4. When someone books, set the status to *Showing scheduled*; after the tour, update it again.

## Local development
```bash
npm install
cp .env.example .env.local   # fill in, or leave Supabase blank for preview mode with sample data
npm run dev
```
Without Supabase settings the site runs in **preview mode** with clearly labeled sample units, and
the admin opens without a login (saving disabled). Production always needs the variables above.
