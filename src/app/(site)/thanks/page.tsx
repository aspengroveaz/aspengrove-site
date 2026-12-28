import type { Metadata } from "next";
import { cookies } from "next/headers";
import { MetaEvent } from "@/components/MetaPixel";
import { property, telHref } from "@/content/property";
import { THANKS_COOKIE } from "@/lib/attribution";

export const metadata: Metadata = { title: "Pick your showing time", robots: { index: false } };

export default async function Thanks() {
  const fresh = (await cookies()).get(THANKS_COOKIE)?.value;
  const first = fresh && fresh !== "-" ? safeDecode(fresh).slice(0, 40) : "";
  const booking = property.bookingUrl;
  const embed = embedUrl(booking);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      {fresh && <MetaEvent name="Lead" />}
      <p className="text-sm font-semibold tracking-[0.2em] text-grove-600 uppercase">Request received</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-grove-800">
        Thanks{first ? `, ${first}` : ""}!{booking ? " Now pick your showing time." : " We got your request."}
      </h1>

      {booking ? (
        <>
          <p className="mt-3 text-lg text-muted">
            {embed ? "Choose any open time below" : "Tap the button to choose any open time"} and you&apos;re all set. You&apos;ll get a confirmation and a reminder.
          </p>
          {embed && (
            <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sand-200">
              <iframe src={embed} title="Book a showing" className="h-[1100px] w-full border-0 sm:h-[760px]" loading="eager" />
            </div>
          )}
          <p className={`${embed ? "mt-4 text-sm text-muted" : "hidden"}`}>Calendar not loading?</p>
          <a href={booking} target="_blank" rel="noreferrer" className={`${embed ? "btn-ghost mt-2" : "btn-accent mt-6"} w-full sm:w-auto`}>
            Open the showing calendar
          </a>
        </>
      ) : (
        <p className="mt-3 text-lg text-muted">We&apos;ll call or text you shortly to set up a time.</p>
      )}

      {telHref && (
        <p className="mt-8 text-muted">
          Don&apos;t see a time that works? Call or text{" "}
          <a href={telHref} className="font-semibold text-ink underline underline-offset-4">{property.phoneDisplay}</a>{" "}
          and we&apos;ll find one.
        </p>
      )}
    </div>
  );
}

// Google only lets its full booking-page address (calendar.google.com/.../schedules/...)
// show inside another site, with ?gv=true. A short calendar.app.google link opens
// in a new tab instead, so we show just the button for it.
function embedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname !== "calendar.google.com" || !u.pathname.includes("/appointments/schedules/")) return null;
    u.searchParams.set("gv", "true");
    return u.toString();
  } catch {
    return null;
  }
}

function safeDecode(v: string) {
  try {
    return decodeURIComponent(v);
  } catch {
    return "";
  }
}
