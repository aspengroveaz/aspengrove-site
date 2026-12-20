import { LEAD_STATUSES, type Lead } from "@/lib/types";
import { hoursWaiting } from "@/lib/format";
import { property } from "@/content/property";

const STATUS_STYLE: Record<string, string> = {
  new: "bg-clay-100 text-clay-600",
  contacted: "bg-sand-200 text-ink",
  showing_scheduled: "bg-grove-100 text-grove-800",
  showing_completed: "bg-grove-100 text-grove-800",
  applied: "bg-grove-600 text-white",
  leased: "bg-grove-800 text-white",
  lost: "bg-sand-100 text-muted",
};

export function StatusPill({ status }: { status: string }) {
  const label = LEAD_STATUSES.find((s) => s.value === status)?.label ?? status;
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status] ?? ""}`}>{label}</span>;
}

/** Red flag when a lead has gone 24h+ without a showing booked. */
export function WaitingFlag({ lead }: { lead: Lead }) {
  const h = hoursWaiting(lead);
  if (h == null || h < 24) return null;
  const txt = h < 48 ? `${h}h` : `${Math.floor(h / 24)} days`;
  return (
    <span className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">No showing · {txt}</span>
  );
}

export function textTemplate(lead: Pick<Lead, "name">) {
  const first = lead.name.split(" ")[0];
  return property.bookingUrl
    ? `Hi ${first}, this is Aspen Grove Apartments. Thanks for requesting a showing! You can pick a time that works for you here: ${property.bookingUrl}. Or just reply with a day and time.`
    : `Hi ${first}, this is Aspen Grove Apartments. Thanks for requesting a showing! What day and time works best for you?`;
}
