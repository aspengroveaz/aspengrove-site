import type { Metadata } from "next";
import { property, telHref } from "@/content/property";

export const metadata: Metadata = { title: "Pick your showing time", robots: { index: false } };

export default async function Thanks({ searchParams }: PageProps<"/thanks">) {
  const n = (await searchParams).n;
  const first = typeof n === "string" ? n.slice(0, 40) : "";
  const booking = property.bookingUrl;

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-sm font-semibold tracking-[0.2em] text-grove-600 uppercase">Request received</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-grove-800">
        Thanks{first ? `, ${first}` : ""}!{booking ? " Now pick your showing time." : " We got your request."}
      </h1>

      {booking ? (
        <>
          <p className="mt-3 text-lg text-muted">
            Choose any open time below and you&apos;re all set. You&apos;ll get a confirmation and a reminder.
          </p>
          <a href={booking} target="_blank" rel="noreferrer" className="btn-accent mt-6 w-full sm:w-auto">
            Open the showing calendar
          </a>
          <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sand-200">
            <iframe src={booking} title="Book a showing" className="h-[720px] w-full border-0" loading="eager" />
          </div>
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
