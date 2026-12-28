import { leadCountsBySpecial, listSpecials } from "@/lib/admin-data";
import { dateOnly, todayInTucson } from "@/lib/format";
import { saveSpecial, setSpecialActive } from "../../actions";
import type { Special } from "@/lib/types";

export default async function SpecialPage({ searchParams }: PageProps<"/admin/special">) {
  const [specials, counts] = await Promise.all([listSpecials(), leadCountsBySpecial()]);
  const { edit: editId, saved } = await searchParams;
  const editing = specials.find((s) => s.id === editId) ?? null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold">Move-in specials</h1>
        <p className="mt-1 text-sm text-muted">
          Save as many specials as you like and pick which one is live. Only one shows on the website at a time. Each
          lead records the special it saw, so you can compare offers month to month.
        </p>
      </div>

      {saved && <p className="rounded-xl bg-grove-50 px-4 py-2 text-sm font-semibold text-grove-800">✓ Special saved.</p>}

      <form action={saveSpecial} className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-sand-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">{editing ? `Editing “${editing.headline}”` : "Add a new special"}</h2>
          {editing && <a href="/admin/special" className="text-sm font-medium text-grove-700 hover:underline">Cancel and add a new one instead</a>}
        </div>
        <input type="hidden" name="id" value={editing?.id ?? ""} />
        <label className="block">
          <span className="label">Headline</span>
          <input name="headline" required defaultValue={editing?.headline} className="field" placeholder="$250 off your first month" />
        </label>
        <label className="block">
          <span className="label">Details <span className="font-normal text-muted">(optional)</span></span>
          <input name="details" defaultValue={editing?.details ?? ""} className="field" placeholder="Sign a 12-month lease by Jan 31." />
        </label>
        <label className="block">
          <span className="label">Fine print <span className="font-normal text-muted">(optional)</span></span>
          <input name="fine_print" defaultValue={editing?.fine_print ?? ""} className="field" placeholder="New residents only. Approved applicants." />
        </label>
        <label className="block sm:w-1/2">
          <span className="label">Ends on <span className="font-normal text-muted">(optional, hides it after)</span></span>
          <input name="ends_on" type="date" defaultValue={editing?.ends_on ?? ""} className="field" />
        </label>
        <label className="flex items-center gap-3 rounded-xl bg-sand-50 p-3">
          <input type="checkbox" name="activate" defaultChecked={editing ? editing.is_active : true} className="h-5 w-5 accent-grove-700" />
          <span>
            <span className="font-medium">Show this special on the website now</span>
            <span className="block text-sm text-muted">Untick to save it for later. Making one live turns the others off.</span>
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary">{editing ? "Save changes" : "Save special"}</button>
          {editing && <button name="as_new" value="1" className="btn-ghost">Save as a new special</button>}
        </div>
      </form>

      <h2 className="font-semibold">Saved specials ({specials.length})</h2>
      <ul className="!mt-2 space-y-2">
        {specials.map((s) => (
          <SpecialRow key={s.id} s={s} leads={counts[s.id] ?? 0} />
        ))}
      </ul>
    </div>
  );
}

function SpecialRow({ s, leads }: { s: Special; leads: number }) {
  const ended = Boolean(s.ends_on && s.ends_on < todayInTucson());
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-sand-200">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{s.headline}</p>
        <p className="text-xs text-muted">
          Created {dateOnly(s.created_at)}{s.ends_on ? ` · ends ${dateOnly(s.ends_on)}` : ""} · {leads} lead{leads === 1 ? "" : "s"}
        </p>
      </div>
      {!s.is_active && <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-muted">Saved, not showing</span>}
      {s.is_active && !ended && <span className="rounded-full bg-clay-100 px-2.5 py-1 text-xs font-semibold text-clay-600">Live</span>}
      {s.is_active && ended && <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-muted">Ended, not showing</span>}
      <a href={`/admin/special?edit=${s.id}`} className="rounded-full px-3 py-1.5 text-sm ring-1 ring-sand-200">Edit</a>
      <form action={setSpecialActive}>
        <input type="hidden" name="id" value={s.id} />
        <input type="hidden" name="active" value={s.is_active ? "0" : "1"} />
        <button className="rounded-full px-3 py-1.5 text-sm ring-1 ring-sand-200">{s.is_active ? "Turn off" : "Make live"}</button>
      </form>
    </li>
  );
}
