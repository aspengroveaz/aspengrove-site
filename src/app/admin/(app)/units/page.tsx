import Link from "next/link";
import { listUnits } from "@/lib/admin-data";
import { duplicateUnit } from "../../actions";
import { availabilityLabel, bedsLabel, money } from "@/lib/format";

export default async function UnitsPage() {
  const units = await listUnits();
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Units</h1>
        <Link href="/admin/units/new" className="btn-primary px-5 py-2 text-sm">Add unit</Link>
      </div>
      <p className="mt-1 text-sm text-muted">Only units marked “Show on website” and not leased appear on the site.</p>
      <ul className="mt-4 space-y-2">
        {units.length === 0 && <li className="rounded-2xl bg-white p-6 text-center text-muted">No units yet. Add your first one.</li>}
        {units.map((u) => (
          <li key={u.id} className="flex items-center gap-2 rounded-2xl bg-white p-3 ring-1 ring-sand-200 hover:ring-grove-600">
            <Link href={`/admin/units/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              {u.photos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={u.photos[0]} alt="" className="h-14 w-14 rounded-xl object-cover" />
              ) : (
                <div className="h-14 w-14 rounded-xl bg-sand-100" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{u.name}</p>
                <p className="text-sm text-muted">{bedsLabel(u.beds)} · {money(u.rent)} · {availabilityLabel(u)}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.is_public && u.status !== "leased" ? "bg-grove-100 text-grove-800" : "bg-sand-100 text-muted"}`}>
                {u.is_public && u.status !== "leased" ? "On website" : "Hidden"}
              </span>
            </Link>
            <form action={duplicateUnit} className="hidden sm:block">
              <input type="hidden" name="id" value={u.id} />
              <button className="rounded-full px-3 py-1.5 text-xs font-semibold text-grove-700 ring-1 ring-sand-200 hover:bg-sand-50" title="Make a copy of this unit">
                Duplicate
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
