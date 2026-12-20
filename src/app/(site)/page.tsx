import { JumpLink } from "@/components/JumpLink";
import { mapHref, property, smsHref, telHref } from "@/content/property";
import { getActiveSpecial, getPublicUnits } from "@/lib/data";
import { todayInTucson } from "@/lib/format";
import { LeafMark, PhotoPlaceholder, SpecialBanner, UnitCard, unitOptions } from "@/components/site";
import { Gallery } from "@/components/Gallery";
import { ShowingForm } from "@/components/ShowingForm";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { unit } = await searchParams;
  const [units, special] = await Promise.all([getPublicUnits(), getActiveSpecial()]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-14 md:grid-cols-2 md:pt-16 md:pb-20">
          <div>
            <p className="mb-4 text-sm font-semibold tracking-[0.2em] text-grove-600 uppercase">
              Apartments in {property.city}, {property.state}
            </p>
            <h1 className="font-display text-5xl leading-[1.05] font-semibold tracking-tight text-grove-800 sm:text-6xl">
              {property.tagline}
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted">{property.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <JumpLink href="#apartments" className="btn-primary">See available apartments</JumpLink>
              <JumpLink href="#showing" className="btn-ghost">Request a showing</JumpLink>
            </div>
            {(telHref || smsHref) && (
              <p className="mt-6 text-sm text-muted">
                Questions? Call or text{" "}
                <a href={telHref} className="font-semibold text-ink underline underline-offset-4">{property.phoneDisplay}</a>
              </p>
            )}
          </div>
          <div className="relative">
            {property.heroImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={property.heroImage} alt={property.fullName} className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl" />
            ) : (
              <PhotoPlaceholder className="aspect-[4/3] rounded-[2rem] shadow-xl md:aspect-[4/5]" />
            )}
            {special && (
              <div className="absolute right-[-1rem] -bottom-6 hidden w-72 rounded-2xl bg-white p-5 shadow-lg ring-1 ring-sand-200 md:block">
                <p className="text-xs font-semibold tracking-[0.18em] text-clay-600 uppercase">Move-in special</p>
                <p className="mt-1 font-display text-xl leading-snug font-semibold">{special.headline}</p>
                <JumpLink href="#showing" className="mt-2 inline-block text-sm font-semibold text-grove-700 underline underline-offset-4">
                  Request a showing
                </JumpLink>
              </div>
            )}
          </div>
        </div>
      </section>

      {special && <div className="md:mt-6"><SpecialBanner special={special} /></div>}

      {/* Photos */}
      {property.gallery.length > 0 && (
        <section id="photos" className="scroll-mt-20 pt-16">
          <div className="mx-auto max-w-6xl px-5">
            <SectionTitle eyebrow="Take a look around" title="Life at Aspen Grove" />
            <Gallery photos={property.gallery} />
          </div>
        </section>
      )}

      {/* Benefits */}
      <section id="amenities" className="scroll-mt-20 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <SectionTitle eyebrow="Living here" title="A comfortable place to come home to" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {property.highlights.map((a) => (
              <div key={a.title} className="rounded-3xl bg-white p-6 ring-1 ring-sand-200">
                <LeafMark className="h-7 w-7 text-grove-600" />
                <h3 className="mt-4 font-display text-lg font-semibold">{a.title}</h3>
                <p className="mt-1 text-sm text-muted">{a.body}</p>
              </div>
            ))}
          </div>
          <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {property.amenities.map((a) => (
              <li key={a} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-grove-100 text-sm text-grove-700">✓</span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Location */}
      {property.streetAddress && (
        <section id="location" className="scroll-mt-20 pb-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 md:grid-cols-[1fr_1.6fr] md:items-center">
            <div>
              <SectionTitle eyebrow="Where we are" title="Find us in Tucson" />
              <address className="mt-5 not-italic text-lg leading-relaxed text-ink">
                {property.streetAddress}
                <br />
                {property.city}, {property.state} {property.zip}
              </address>
              <div className="mt-6 flex flex-wrap gap-3">
                {mapHref && (
                  <a href={mapHref} target="_blank" rel="noreferrer" className="btn-primary">Get directions</a>
                )}
                <a href={telHref} className="btn-ghost">Call {property.phoneDisplay}</a>
              </div>
            </div>
            <div className="overflow-hidden rounded-[2rem] bg-sand-100 shadow-sm ring-1 ring-sand-200">
              <iframe
                title={`Map of ${property.name}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(`${property.streetAddress}, ${property.city}, ${property.state} ${property.zip}`)}&z=14&output=embed`}
                className="aspect-[4/3] w-full md:aspect-[16/10]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      )}

      {/* Apartments */}
      <section id="apartments" className="scroll-mt-20 bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <SectionTitle eyebrow="Find your next home" title="Available apartments" />
          {units.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {units.map((u) => <UnitCard key={u.id} unit={u} />)}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-sand-300 bg-sand-50 p-8 text-center">
              <p className="font-display text-xl">Studios, one- and two-bedroom apartments.</p>
              <p className="mt-2 text-muted">Request a showing below and we&apos;ll tell you what&apos;s available now.</p>
            </div>
          )}
        </div>
      </section>

      {/* How it works + form */}
      <section id="showing" className="scroll-mt-20 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2">
          <div>
            <SectionTitle eyebrow="Ready to take a look?" title="Let's find a time that works" />
            <ol className="mt-8 space-y-6">
              {[
                ["Tell us about you", "Name, mobile number, and when you'd like to move in. It takes 30 seconds."],
                ["Pick a showing time", "Right after you submit, choose a time that fits your schedule."],
                ["Tour and apply", "Meet our on-site manager, see the apartment, and apply if it feels like home."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-grove-700 font-semibold text-white">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{t}</p>
                    <p className="text-sm text-muted">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-sand-200 sm:p-8">
            {special && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border-2 border-[#16a34a] bg-white px-4 py-3 shadow-[0_0_0_4px_rgba(22,163,74,0.12)]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white" aria-hidden="true">
                  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold tracking-[0.14em] text-[#15803d] uppercase">Special applied</p>
                  <p className="font-display text-lg leading-snug font-semibold text-ink">{special.headline}</p>
                </div>
              </div>
            )}
            <ShowingForm key={typeof unit === "string" ? unit : ""} units={unitOptions(units)} defaultUnitId={typeof unit === "string" ? unit : ""} minDate={todayInTucson()} />
          </div>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-sm font-semibold tracking-[0.2em] text-grove-600 uppercase">{eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-grove-800 sm:text-4xl">{title}</h2>
    </div>
  );
}
