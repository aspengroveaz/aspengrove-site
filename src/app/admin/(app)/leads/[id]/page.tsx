import Link from "next/link";
import { notFound } from "next/navigation";
import { getLead } from "@/lib/admin-data";
import { dateOnly, dateTime, phoneDisplay } from "@/lib/format";
import { LEAD_STATUSES } from "@/lib/types";
import { StatusPill, WaitingFlag, textTemplate } from "@/components/admin";
import { CopyButton } from "@/components/CopyButton";
import { addLeadNote, markContacted, setLeadStatus } from "../../../actions";

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  const found = await getLead((await params).id);
  if (!found) notFound();
  const { lead: l, activity } = found;

  return (
    <div className="space-y-5">
      <Link href="/admin" className="text-sm text-muted hover:text-ink">← Leads</Link>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-sand-200">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-semibold">{l.name}</h1>
          <StatusPill status={l.status} />
          <WaitingFlag lead={l} />
        </div>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <Item k="Mobile" v={phoneDisplay(l.phone)} />
          <Item k="Move-in" v={dateOnly(l.move_in_date)} />
          <Item k="Unit" v={l.unit_label ?? "Not specified"} />
          <Item k="Came in" v={dateTime(l.created_at)} />
          <Item k="Source" v={[l.source, l.medium, l.campaign].filter(Boolean).join(" / ") || "direct"} />
          <Item k="Special shown" v={l.special_headline ?? "None"} />
          {l.showing_at && <Item k="Showing" v={dateTime(l.showing_at)} />}
          {l.last_contacted_at && <Item k="Last follow-up" v={dateTime(l.last_contacted_at)} />}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
          <a href={`tel:+1${l.phone}`} className="rounded-full bg-grove-700 px-4 py-2 text-white">Call</a>
          <CopyButton text={l.phone} label="Copy number" className="rounded-full bg-sand-100 px-4 py-2" />
          <CopyButton text={textTemplate(l)} label="Copy text message" className="rounded-full bg-sand-100 px-4 py-2" />
          <form action={markContacted}>
            <input type="hidden" name="id" value={l.id} />
            <button className="rounded-full bg-sand-100 px-4 py-2">Log follow-up</button>
          </form>
        </div>
        <p className="mt-2 text-xs text-muted">Paste the text into Google Voice, then tap “Log follow-up”.</p>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-sand-200">
        <h2 className="font-semibold">Update status</h2>
        <form action={setLeadStatus} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="id" value={l.id} />
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={l.status} className="field">
              {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="showing_at">Showing time <span className="font-normal text-muted">(if scheduled)</span></label>
            <input id="showing_at" name="showing_at" type="datetime-local" className="field" />
          </div>
          <button className="btn-primary">Save</button>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-sand-200">
        <h2 className="font-semibold">Notes</h2>
        <form action={addLeadNote} className="mt-3 space-y-3">
          <input type="hidden" name="id" value={l.id} />
          <textarea name="body" rows={3} required className="field" placeholder="Left voicemail, wants a 2-bed, prefers evenings…" />
          <button className="btn-ghost">Add note</button>
        </form>
        <ul className="mt-5 space-y-3">
          {activity.map((a) => (
            <li key={a.id} className="border-l-2 border-sand-200 pl-3 text-sm">
              <p className={a.kind === "note" ? "" : "text-muted"}>{a.body}</p>
              <p className="text-xs text-muted">{a.author?.split("@")[0]} · {dateTime(a.created_at)}</p>
            </li>
          ))}
          <li className="border-l-2 border-sand-200 pl-3 text-sm text-muted">
            Requested a showing on the website · {dateTime(l.created_at)}
          </li>
        </ul>
      </section>
    </div>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
