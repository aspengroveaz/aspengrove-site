import type { Lead, Unit } from "./types";

export const TZ = "America/Phoenix";

export function money(n: number | null | undefined) {
  if (n == null) return "";
  return `$${n.toLocaleString("en-US")}`;
}

export function bedsLabel(beds: number) {
  return beds === 0 ? "Studio" : `${beds} bed`;
}

export function bathsLabel(baths: number) {
  return `${Number(baths)} bath`;
}

export function phoneDisplay(digits: string) {
  const d = digits.replace(/\D/g, "").slice(-10);
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : digits;
}

// "2027-01-15" -> "Jan 15, 2027" without timezone drift
export function dateOnly(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = {}) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
    ...opts,
  });
}

export function dateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  });
}

export function todayInTucson() {
  return new Date().toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD
}

export function availabilityLabel(u: Pick<Unit, "status" | "available_on">) {
  if (u.status === "leased") return "Leased";
  if (!u.available_on || u.available_on <= todayInTucson()) return "Available now";
  return `Available ${dateOnly(u.available_on, { year: undefined })}`;
}

/** Hours since the lead came in, if it still has no showing booked. */
export function hoursWaiting(lead: Pick<Lead, "status" | "created_at">) {
  if (lead.status !== "new" && lead.status !== "contacted") return null;
  return Math.floor((Date.now() - new Date(lead.created_at).getTime()) / 36e5);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function withinDays(iso: string, days: number) {
  return Date.now() - new Date(iso).getTime() < days * 864e5;
}
