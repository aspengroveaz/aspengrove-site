import Link from "next/link";
import { notFound } from "next/navigation";
import { getUnit } from "@/lib/admin-data";
import { PhotoUploader } from "@/components/PhotoUploader";
import { changeUnitPhoto, deleteUnit, duplicateUnit, saveUnit } from "../../../actions";

export default async function UnitEditPage({ params, searchParams }: PageProps<"/admin/units/[id]">) {
  const { id } = await params;
  const { saved, copied } = await searchParams;
  const unit = id === "new" ? null : await getUnit(id);
  if (id !== "new" && !unit) notFound();

  return (
    <div className="space-y-5">
      <Link href="/admin/units" className="text-sm text-muted hover:text-ink">← Units</Link>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">{unit ? unit.name : "New unit"}</h1>
        {unit && (
          <form action={duplicateUnit}>
            <input type="hidden" name="id" value={unit.id} />
            <button className="btn-ghost px-4 py-2 text-sm">Duplicate</button>
          </form>
        )}
      </div>
      {saved && <p className="rounded-xl bg-grove-50 px-4 py-2 text-sm text-grove-800">Saved.</p>}
      {copied && (
        <p className="rounded-xl bg-grove-50 px-4 py-2 text-sm text-grove-800">
          Copy made. It&apos;s hidden from the website until you rename it, check the details, tick “Show on website” and save.
        </p>
      )}

      <form action={saveUnit} className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-sand-200">
        <input type="hidden" name="id" value={unit?.id ?? ""} />
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Name" hint="e.g. Unit 12"><input name="name" required defaultValue={unit?.name} className="field" /></F>
          <F label="Status">
            <select name="status" defaultValue={unit?.status ?? "available"} className="field">
              <option value="available">Available</option>
              <option value="coming_soon">Coming soon</option>
              <option value="leased">Leased (hides it)</option>
            </select>
          </F>
          <F label="Bedrooms" hint="0 = studio"><input name="beds" type="number" min={0} max={5} defaultValue={unit?.beds ?? 1} className="field" /></F>
          <F label="Bathrooms"><input name="baths" type="number" min={1} max={4} step={0.5} defaultValue={unit?.baths ?? 1} className="field" /></F>
          <F label="Monthly rent ($)"><input name="rent" inputMode="numeric" defaultValue={unit?.rent ?? ""} className="field" /></F>
          <F label="Deposit ($)" hint="optional"><input name="deposit" inputMode="numeric" defaultValue={unit?.deposit ?? ""} className="field" /></F>
          <F label="Square feet" hint="optional"><input name="sqft" inputMode="numeric" defaultValue={unit?.sqft ?? ""} className="field" /></F>
          <F label="Available on" hint="blank = now"><input name="available_on" type="date" defaultValue={unit?.available_on ?? ""} className="field" /></F>
        </div>
        <F label="Description"><textarea name="description" rows={4} defaultValue={unit?.description ?? ""} className="field" /></F>
        <F label="Features" hint="one per line"><textarea name="features" rows={4} defaultValue={unit?.features.join("\n")} className="field" /></F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Sort order" hint="lower shows first"><input name="sort_order" type="number" defaultValue={unit?.sort_order ?? 0} className="field" /></F>
          <F label="Web address" hint="auto from name"><input name="slug" defaultValue={unit?.slug} className="field" placeholder="unit-12" /></F>
        </div>
        <label className="flex items-center gap-3 rounded-xl bg-sand-50 p-3">
          <input type="checkbox" name="is_public" defaultChecked={unit?.is_public ?? false} className="h-5 w-5 accent-grove-700" />
          <span className="font-medium">Show on website</span>
        </label>
        <button className="btn-primary">Save unit</button>
      </form>

      {unit && (
        <section className="rounded-2xl bg-white p-5 ring-1 ring-sand-200">
          <h2 className="font-semibold">Photos</h2>
          <p className="mb-3 text-sm text-muted">The first photo is the cover. Bright, tidy, real photos get the most showings.</p>
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {unit.photos.map((p, i) => (
              <div key={p} className="overflow-hidden rounded-xl ring-1 ring-sand-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt="" className="aspect-[4/3] w-full object-cover" />
                <div className="flex text-xs">
                  {i > 0 && <PhotoBtn id={unit.id} url={p} op="cover" label="Make cover" />}
                  <PhotoBtn id={unit.id} url={p} op="remove" label="Remove" />
                </div>
              </div>
            ))}
          </div>
          <PhotoUploader unitId={unit.id} />
        </section>
      )}

      {unit && (
        <form action={deleteUnit} className="rounded-2xl bg-white p-5 ring-1 ring-sand-200">
          <input type="hidden" name="id" value={unit.id} />
          <p className="text-sm text-muted">To take a unit off the site, untick “Show on website” or mark it leased. Delete only removes mistakes.</p>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirm" required /> Yes, delete this unit and its photos
          </label>
          <button className="mt-3 rounded-full px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200">Delete unit</button>
        </form>
      )}
    </div>
  );
}

function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label} {hint && <span className="font-normal text-muted">({hint})</span>}</span>
      {children}
    </label>
  );
}

function PhotoBtn({ id, url, op, label }: { id: string; url: string; op: string; label: string }) {
  return (
    <form action={changeUnitPhoto} className="flex-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="url" value={url} />
      <input type="hidden" name="op" value={op} />
      <button className="w-full py-2 hover:bg-sand-100">{label}</button>
    </form>
  );
}
