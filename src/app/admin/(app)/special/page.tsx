import Link from "next/link";
import { leadCountsBySpecial, listSpecials } from "@/lib/admin-data";
import { dateOnly, todayInTucson } from "@/lib/format";
import { saveSpecial, setSpecialActive } from "../../actions";
import type { Special } from "@/lib/types";

export default async function SpecialPage({ searchParams }: PageProps<"/admin/special">) {
  const [specials, counts] = await Promise.all([listSpecials(), leadCountsBySpecial()]);
  const { edit, copy, new: isNew, saved } = await searchParams;
  const editing = specials.find((s) => s.id === edit) ?? null;
  const copying = editing ? null : (specials.find((s) => s.id === copy) ?? null);
  const editorOpen = Boolean(editing || copying || isNew);
  const today = todayInTucson();
  const showing = (s: Special) => s.is_active && !(s.ends_on && s.ends_on < today);
  // The one that's on the website first, then the rest newest first.
  const ordered = [...specials].sort((a, b) => Number(showing(b)) - Number(showing(a)));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Move-in specials</h1>
          <p className="mt-1 text-sm text-muted">
            Save as many as you like. Only one shows on the website at a time, and each lead records the special it saw.
          </p>
        </div>
        {!editorOpen && <Link href="/admin/special?new=1" className="btn-primary !px-5 !py-2.5 !text-sm">+ New special</Link>}
      </div>

      {saved && !editorOpen && <p className="rounded-xl bg-grove-50 px-4 py-2 text-sm font-semibold text-grove-800" role="status">✓ Special saved.</p>}

      {editorOpen && <Editor key={editing?.id ?? copying?.id ?? "new"} editing={editing} from={copying} />}

      {!editorOpen && specials.length > 0 && !specials.some(showing) && (
        <p className="rounded-xl bg-sand-100 px-4 py-3 text-sm">No special is showing on the website right now. Tap “Make live” on one to show it.</p>
      )}
      {specials.length === 0 && !editorOpen && (
        <p className="rounded-2xl bg-white p-6 text-center text-muted ring-1 ring-sand-200">No specials yet. Tap “+ New special” to add the first one.</p>
      )}

      <ul className="space-y-3">
        {ordered.map((s) => (
          <SpecialCard key={s.id} s={s} leads={counts[s.id] ?? 0} live={showing(s)} ended={Boolean(s.ends_on && s.ends_on < today)} current={s.id === editing?.id} />
        ))}
      </ul>
    </div>
  );
}

function Editor({ editing, from }: { editing: Special | null; from: Special | null }) {
  const base = editing ?? from;
  return (
    <form action={saveSpecial} id="editor" className="space-y-4 rounded-2xl bg-white p-5 ring-2 ring-grove-600">
      <h2 className="font-semibold">
        {editing ? `Editing “${editing.headline}”` : from ? `New special, copied from “${from.headline}”` : "New special"}
      </h2>
      {from && <p className="!mt-1 text-sm text-muted">Change what you need, then save. The original stays as it is.</p>}
      <input type="hidden" name="id" value={editing?.id ?? ""} />
      <label className="block">
        <span className="label">Headline</span>
        <input name="headline" required defaultValue={base?.headline} autoFocus={!base} className="field" placeholder="$250 off your first month" />
      </label>
      <label className="block">
        <span className="label">Details <span className="font-normal text-muted">(optional)</span></span>
        <input name="details" defaultValue={base?.details ?? ""} className="field" placeholder="Sign a 12-month lease by Jan 31." />
      </label>
      <label className="block">
        <span className="label">Fine print <span className="font-normal text-muted">(optional)</span></span>
        <input name="fine_print" defaultValue={base?.fine_print ?? ""} className="field" placeholder="New residents only. Approved applicants." />
      </label>
      <label className="block sm:w-1/2">
        <span className="label">Ends on <span className="font-normal text-muted">(optional, hides it after)</span></span>
        <input name="ends_on" type="date" defaultValue={base?.ends_on ?? ""} className="field" />
      </label>
      <label className="flex items-center gap-3 rounded-xl bg-sand-50 p-3">
        <input type="checkbox" name="activate" defaultChecked={editing ? editing.is_active : false} className="h-5 w-5 accent-grove-700" />
        <span>
          <span className="font-medium">Show this special on the website now</span>
          <span className="block text-sm text-muted">Leave unticked to save it for later. Making one live turns the others off.</span>
        </span>
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary">{editing ? "Save changes" : "Save special"}</button>
        <Link href="/admin/special" className="btn-ghost">Cancel</Link>
      </div>
    </form>
  );
}

function SpecialCard({ s, leads, live, ended, current }: { s: Special; leads: number; live: boolean; ended: boolean; current: boolean }) {
  const pill = "rounded-full px-3 py-1.5 text-sm font-medium ring-1 ring-sand-200 hover:bg-sand-50";
  return (
    <li className={`rounded-2xl bg-white p-4 ${live ? "ring-2 ring-grove-600" : "ring-1 ring-sand-200"} ${current ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold">{s.headline}</p>
          {s.details && <p className="text-sm">{s.details}</p>}
          {s.fine_print && <p className="text-xs text-muted">{s.fine_print}</p>}
        </div>
        {live && <span className="rounded-full bg-grove-700 px-2.5 py-1 text-xs font-semibold text-white">Live on the website</span>}
        {s.is_active && ended && <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-muted">Ended, not showing</span>}
        {!s.is_active && <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-muted">Saved, not showing</span>}
      </div>
      <p className="mt-2 text-xs text-muted">
        Created {dateOnly(s.created_at)}{s.ends_on ? ` · ${ended ? "ended" : "ends"} ${dateOnly(s.ends_on)}` : ""} · {leads} lead{leads === 1 ? "" : "s"}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <form action={setSpecialActive}>
          <input type="hidden" name="id" value={s.id} />
          <input type="hidden" name="active" value={s.is_active ? "0" : "1"} />
          <button className={s.is_active ? pill : "rounded-full bg-grove-700 px-3 py-1.5 text-sm font-medium text-white"}>{s.is_active ? "Turn off" : "Make live"}</button>
        </form>
        <Link href={`/admin/special?edit=${s.id}`} className={pill}>Edit</Link>
        <Link href={`/admin/special?copy=${s.id}`} className={pill}>Duplicate</Link>
      </div>
    </li>
  );
}
