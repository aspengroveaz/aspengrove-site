import Link from "next/link";
import { JumpLink } from "@/components/JumpLink";
import { property, smsHref, telHref, mapHref } from "@/content/property";
import { availabilityLabel, bathsLabel, bedsLabel, money } from "@/lib/format";
import type { Special, Unit } from "@/lib/types";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${light ? "text-white" : "text-grove-800"}`}>
      <LeafMark className="h-7 w-7" />
      <span className="font-display text-xl font-semibold tracking-tight">{property.name}</span>
    </Link>
  );
}

export function LeafMark({ className = "" }: { className?: string }) {
  // Simple aspen leaf
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 3c6 4 9 9 9 14a9 9 0 0 1-18 0c0-5 3-10 9-14Z" fill="currentColor" opacity=".9" />
      <path d="M16 9v20M16 16l-4-3M16 21l5-4" stroke="#fbf8f3" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-200/80 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-6 text-sm font-medium">
          <JumpLink href="/#amenities" className="hidden hover:text-grove-700 sm:block">Amenities</JumpLink>
          <JumpLink href="/#apartments" className="hidden hover:text-grove-700 sm:block">Apartments</JumpLink>
          <JumpLink href="/#location" className="hidden hover:text-grove-700 md:block">Location</JumpLink>
          {telHref && (
            <a href={telHref} className="hidden hover:text-grove-700 md:block">{property.phoneDisplay}</a>
          )}
          <JumpLink href="/#showing" className="rounded-full bg-grove-700 px-4 py-2 text-white hover:bg-grove-800">
            Request a showing
          </JumpLink>
        </nav>
      </div>
    </header>
  );
}

/** Call / Text / Showing bar pinned to the bottom of phones. */
export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-white/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
      <div className="grid grid-cols-3 gap-2 text-sm font-semibold">
        {telHref ? (
          <a href={telHref} className="rounded-full border border-sand-300 py-3 text-center">Call</a>
        ) : <span />}
        {smsHref ? (
          <a href={smsHref} className="rounded-full border border-sand-300 py-3 text-center">Text</a>
        ) : <span />}
        <JumpLink href="/#showing" className="rounded-full bg-clay-500 py-3 text-center text-white">Showing</JumpLink>
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-grove-800 pb-24 text-grove-100 sm:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 text-sm text-grove-100/80">
            {property.streetAddress ? `${property.streetAddress}, ` : ""}
            {property.city}, {property.state} {property.zip}
          </p>
          {mapHref && (
            <a href={mapHref} className="mt-1 inline-block text-sm underline underline-offset-4" target="_blank" rel="noreferrer">
              Get directions
            </a>
          )}
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Call or text</p>
          {telHref ? (
            <a href={telHref} className="mt-2 block text-lg text-white">{property.phoneDisplay}</a>
          ) : (
            <p className="mt-2">Phone number coming soon</p>
          )}
          <JumpLink href="/#showing" className="mt-2 inline-block underline underline-offset-4">Request a showing online</JumpLink>
        </div>
        <div className="flex items-start gap-3 text-sm">
          <EqualHousingIcon className="h-10 w-10 shrink-0" />
          <p className="text-grove-100/80">
            Equal Housing Opportunity. We do business in accordance with the Fair Housing Act and do not
            discriminate on the basis of race, color, religion, sex, disability, familial status, or national origin.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-4 text-xs text-grove-100/70">
          <span>© {new Date().getFullYear()} {property.fullName}</span>
          <span className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/admin" className="hover:text-white">Team login</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

export function EqualHousingIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="Equal Housing Opportunity">
      <path d="M20 4 3 16h4v18h26V16h4L20 4Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="13" y="19" width="14" height="3" fill="currentColor" />
      <rect x="13" y="25" width="14" height="3" fill="currentColor" />
    </svg>
  );
}

export function SpecialBanner({ special }: { special: Special }) {
  return (
    <section className="bg-clay-500 text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase opacity-80">Move-in special</p>
          <p className="font-display text-2xl font-semibold">{special.headline}</p>
          {special.details && <p className="mt-1 text-sm opacity-90">{special.details}</p>}
        </div>
        <JumpLink href="/#showing" className="btn shrink-0 bg-white text-clay-600 hover:bg-clay-50">
          Claim this offer
        </JumpLink>
      </div>
    </section>
  );
}

export function PhotoPlaceholder({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-grove-100 via-sand-100 to-clay-100 ${className}`}>
      <LeafMark className="h-16 w-16 text-grove-600/25" />
      {label && (
        <span className="absolute bottom-3 left-3 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-muted">{label}</span>
      )}
    </div>
  );
}

export function UnitCard({ unit }: { unit: Unit }) {
  const cover = unit.photos[0];
  const href = `/?unit=${unit.id}#showing`;
  const hasDetails = Boolean(unit.description) || unit.features.length > 0;
  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-sm transition hover:shadow-md">
      <JumpLink href={href} className="block">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={unit.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />
        ) : (
          <PhotoPlaceholder label="Photos coming soon" className="aspect-[4/3]" />
        )}
      </JumpLink>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl font-semibold">{unit.name}</h3>
          {unit.rent != null && (
            <p className="text-lg font-semibold text-grove-700">
              {money(unit.rent)}<span className="text-sm font-normal text-muted">/mo</span>
            </p>
          )}
        </div>
        <p className="mt-1 text-sm text-muted">
          {bedsLabel(unit.beds)} · {bathsLabel(unit.baths)}
          {unit.sqft ? ` · ${unit.sqft.toLocaleString()} sq ft` : ""}
        </p>
        {hasDetails && (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold text-grove-700">See details</summary>
            {unit.description && <p className="mt-2 leading-relaxed whitespace-pre-line text-muted">{unit.description}</p>}
            {unit.features.length > 0 && (
              <ul className="mt-2 space-y-1">
                {unit.features.map((f, i) => <li key={i}><FeatureText text={f} /></li>)}
              </ul>
            )}
          </details>
        )}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="rounded-full bg-grove-50 px-3 py-1 text-xs font-semibold text-grove-700">
            {availabilityLabel(unit)}
          </span>
          <JumpLink href={href} className="text-sm font-semibold text-clay-600 hover:underline">Request a showing →</JumpLink>
        </div>
      </div>
    </div>
  );
}

/**
 * One feature line. "Label: details" shows the label in bold, and **text** is
 * bold anywhere, so "Amenities: Pool, Laundry" reads like a listing.
 */
export function FeatureText({ text }: { text: string }) {
  if (text.includes("**")) {
    return <>{text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-ink">{part}</strong> : part))}</>;
  }
  const i = text.indexOf(":");
  if (i > 0 && i <= 40) {
    return <><strong className="font-semibold text-ink">{text.slice(0, i + 1)}</strong>{text.slice(i + 1)}</>;
  }
  return <>{text}</>;
}

export function unitOptions(units: Unit[]) {
  return units.map((u) => ({
    id: u.id,
    label: `${u.name} · ${bedsLabel(u.beds)}${u.rent ? ` · ${money(u.rent)}` : ""}`,
  }));
}
