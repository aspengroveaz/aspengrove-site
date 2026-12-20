import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveSpecial, getPublicUnit, getPublicUnits } from "@/lib/data";
import { availabilityLabel, bathsLabel, bedsLabel, money, todayInTucson } from "@/lib/format";
import { PhotoPlaceholder, unitOptions, FeatureText } from "@/components/site";
import { ShowingForm } from "@/components/ShowingForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/units/[slug]">): Promise<Metadata> {
  const unit = await getPublicUnit((await params).slug);
  if (!unit) return {};
  return {
    title: `${unit.name}: ${bedsLabel(unit.beds)}${unit.rent ? `, ${money(unit.rent)}/mo` : ""}`,
    openGraph: unit.photos[0] ? { images: [unit.photos[0]] } : undefined,
  };
}

export default async function UnitPage({ params }: PageProps<"/units/[slug]">) {
  const { slug } = await params;
  const [unit, units, special] = await Promise.all([getPublicUnit(slug), getPublicUnits(), getActiveSpecial()]);
  if (!unit) notFound();

  const options = unitOptions(units.some((u) => u.id === unit.id) ? units : [unit, ...units]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <Link href="/#apartments" className="text-sm font-medium text-muted hover:text-ink">← All apartments</Link>

      {/* Photos: swipe on phones */}
      <div className="mt-4 -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        {unit.photos.length > 0 ? (
          unit.photos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`${unit.name} photo ${i + 1}`} className="aspect-[4/3] w-[85%] shrink-0 snap-center rounded-3xl object-cover sm:w-[48%]" />
          ))
        ) : (
          <PhotoPlaceholder label="Photos coming soon" className="aspect-[16/9] w-full rounded-3xl" />
        )}
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_420px]">
        <div>
          <span className="rounded-full bg-grove-50 px-3 py-1 text-xs font-semibold text-grove-700">{availabilityLabel(unit)}</span>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-grove-800">{unit.name}</h1>
          <p className="mt-2 text-lg text-muted">
            {bedsLabel(unit.beds)} · {bathsLabel(unit.baths)}
            {unit.sqft ? ` · ${unit.sqft.toLocaleString()} sq ft` : ""}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {unit.rent != null && <Fact label="Monthly rent" value={money(unit.rent)} />}
            {unit.deposit != null && <Fact label="Deposit" value={money(unit.deposit)} />}
            <Fact label="Move in" value={availabilityLabel(unit).replace("Available ", "")} />
          </dl>

          {special && (
            <div className="mt-6 rounded-2xl bg-clay-50 p-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-clay-600 uppercase">Move-in special</p>
              <p className="mt-1 font-display text-xl font-semibold">{special.headline}</p>
              {special.details && <p className="mt-1 text-sm text-muted">{special.details}</p>}
              {special.fine_print && <p className="mt-2 text-xs text-muted">{special.fine_print}</p>}
            </div>
          )}

          {unit.description && <p className="mt-6 leading-relaxed whitespace-pre-line">{unit.description}</p>}

          {unit.features.length > 0 && (
            <>
              <h2 className="mt-8 font-display text-xl font-semibold">Features</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {unit.features.map((f, i) => (
                  <li key={i} className="flex gap-2"><span className="text-grove-600">✓</span><span><FeatureText text={f} /></span></li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside id="showing" className="scroll-mt-20 self-start rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-sand-200 md:sticky md:top-24">
          <h2 className="font-display text-2xl font-semibold">See it in person</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Request a showing and pick a time right after.</p>
          <ShowingForm units={options} defaultUnitId={unit.id} minDate={todayInTucson()} />
        </aside>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-sand-200">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  );
}
