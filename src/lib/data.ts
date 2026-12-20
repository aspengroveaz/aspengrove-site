import "server-only";
import { DEMO_MODE, db } from "./supabase";
import { demoSpecial, demoUnits } from "./demo";
import { todayInTucson } from "./format";
import type { Special, Unit } from "./types";

/** Units visitors can see, available first. */
export async function getPublicUnits(): Promise<Unit[]> {
  if (DEMO_MODE) return demoUnits;
  const { data, error } = await db()
    .from("units")
    .select("*")
    .eq("is_public", true)
    .neq("status", "leased")
    .order("sort_order")
    .order("rent");
  if (error) {
    console.error("[data] could not load units", error);
    return [];
  }
  return data as Unit[];
}

export async function getPublicUnit(slug: string): Promise<Unit | null> {
  if (DEMO_MODE) return demoUnits.find((u) => u.slug === slug) ?? null;
  const { data } = await db()
    .from("units")
    .select("*")
    .eq("slug", slug)
    .eq("is_public", true)
    .maybeSingle();
  return (data as Unit) ?? null;
}

/** The special currently shown on the site, if any. */
export async function getActiveSpecial(): Promise<Special | null> {
  if (DEMO_MODE) return demoSpecial;
  const { data, error } = await db().from("specials").select("*").eq("is_active", true).maybeSingle();
  if (error) console.error("[data] could not load special", error);
  const s = data as Special | null;
  if (!s) return null;
  if (s.ends_on && s.ends_on < todayInTucson()) return null;
  return s;
}
