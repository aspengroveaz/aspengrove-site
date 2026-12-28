import "server-only";
import { DEMO_MODE, db } from "./supabase";
import { demoLeads, demoSpecial, demoUnits } from "./demo";
import type { Lead, LeadActivity, Special, Unit } from "./types";

export async function listLeads(): Promise<Lead[]> {
  if (DEMO_MODE) return demoLeads;
  const { data, error } = await db().from("leads").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw error;
  return data as Lead[];
}

export async function getLead(id: string): Promise<{ lead: Lead; activity: LeadActivity[] } | null> {
  if (DEMO_MODE) {
    const lead = demoLeads.find((l) => l.id === id);
    return lead ? { lead, activity: [] } : null;
  }
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [{ data: lead }, { data: activity }] = await Promise.all([
    db().from("leads").select("*").eq("id", id).maybeSingle(),
    db().from("lead_activity").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
  ]);
  return lead ? { lead: lead as Lead, activity: (activity ?? []) as LeadActivity[] } : null;
}

export async function listUnits(): Promise<Unit[]> {
  if (DEMO_MODE) return demoUnits;
  const { data, error } = await db().from("units").select("*").order("sort_order").order("name");
  if (error) throw error;
  return data as Unit[];
}

export async function getUnit(id: string): Promise<Unit | null> {
  if (DEMO_MODE) return demoUnits.find((u) => u.id === id) ?? null;
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await db().from("units").select("*").eq("id", id).maybeSingle();
  return data as Unit | null;
}

export async function listSpecials(): Promise<Special[]> {
  if (DEMO_MODE) return [demoSpecial];
  const { data, error } = await db().from("specials").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data as Special[];
}

/** Lead counts per special, to compare offers month to month. */
export async function leadCountsBySpecial(): Promise<Record<string, number>> {
  if (DEMO_MODE) return {};
  const { data } = await db().from("leads").select("*").not("special_id", "is", null);
  const counts: Record<string, number> = {};
  ((data ?? []) as Lead[]).forEach((r) => {
    if (r.special_id && !r.archived_at) counts[r.special_id] = (counts[r.special_id] ?? 0) + 1;
  });
  return counts;
}
