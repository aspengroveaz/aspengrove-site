import Link from "next/link";
import { listLeads } from "@/lib/admin-data";
import { dateOnly, dateTime, hoursWaiting, phoneDisplay, withinDays } from "@/lib/format";
import { StatusPill, WaitingFlag, textTemplate } from "@/components/admin";
import { CopyButton } from "@/components/CopyButton";
import { markContacted } from "../actions";
import type { Lead } from "@/lib/types";

const VIEWS = {
  attention: { label: "Needs follow-up", test: (l: Lead) => l.status === "new" || l.status === "contacted" },
  open: { label: "All open", test: (l: Lead) => l.status !== "leased" && l.status !== "lost" },
  all: { label: "All", test: () => true },
} as const;

export default async function LeadsPage({ searchParams }: PageProps<"/admin">) {
  const v = (await searchParams).view;
  const view = (typeof v === "string" && v in VIEWS ? v : "attention") as keyof typeof VIEWS;
  const leads = await listLeads();
  const shown = leads.filter(VIEWS[view].test);
  const overdue = leads.filter((l) => (hoursWaiting(l) ?? 0) >= 24).length;
  const thisWeek = leads.filter((l) => withinDays(l.created_at, 7)).length;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="New this week" value={thisWeek} />
        <Stat label="No showing after 24h" value={overdue} alert={overdue > 0} />
        <Stat label="Showings scheduled" value={leads.filter((l) => l.status === "showing_scheduled").length} />
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto">
        {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((k) => (
          <Link
            key={k}
            href={`/admin?view=${k}`}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${k === view ? "bg-grove-700 text-white" : "bg-white ring-1 ring-sand-200"}`}
          >
            {VIEWS[k].label} ({leads.filter(VIEWS[k].test).length})
          </Link>
        ))}
      </div>

      <ul className="mt-4 space-y-3">
        {shown.length === 0 && <li className="rounded-2xl bg-white p-6 text-center text-muted">Nothing here right now.</li>}
        {shown.map((l) => (
          <li key={l.id} className="rounded-2xl bg-white p-4 ring-1 ring-sand-200">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/admin/leads/${l.id}`} className="text-lg font-semibold hover:underline">{l.name}</Link>
              <StatusPill status={l.status} />
              <WaitingFlag lead={l} />
              <span className="ml-auto text-xs text-muted">{dateTime(l.created_at)}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              Move-in {dateOnly(l.move_in_date)}
              {l.unit_label ? ` · ${l.unit_label}` : ""} · from <strong className="text-ink">{l.source ?? "direct"}</strong>
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-sm font-medium">
              <a href={`tel:+1${l.phone}`} className="rounded-full bg-grove-700 px-4 py-2 text-white">Call {phoneDisplay(l.phone)}</a>
              <CopyButton text={textTemplate(l)} label="Copy text message" className="rounded-full bg-sand-100 px-4 py-2" />
              {(l.status === "new" || l.status === "contacted") && (
                <form action={markContacted}>
                  <input type="hidden" name="id" value={l.id} />
                  <button className="rounded-full bg-sand-100 px-4 py-2">Log follow-up</button>
                </form>
              )}
              <Link href={`/admin/leads/${l.id}`} className="rounded-full px-4 py-2 text-grove-700">Open →</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stat({ label, value, alert }: { label: string; value: number; alert?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ${alert ? "bg-red-50 ring-1 ring-red-200" : "bg-white ring-1 ring-sand-200"}`}>
      <p className={`text-2xl font-semibold ${alert ? "text-red-700" : ""}`}>{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
