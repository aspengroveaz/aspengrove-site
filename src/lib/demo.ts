// Sample content used only when Supabase is not configured (local preview).
// None of this is real property data.
import type { Lead, Special, Unit } from "./types";

const base = { deposit: null, is_public: true, photos: [] as string[], features: [] as string[] };

export const demoUnits: Unit[] = [
  {
    ...base, id: "demo-1", slug: "sample-1br", name: "Sample 1-bedroom", beds: 1, baths: 1,
    sqft: 650, rent: 950, available_on: null, status: "available", sort_order: 1,
    description: "Sample listing for preview. Real units are added in the admin.",
    features: ["Sample feature", "Sample feature"],
  },
  {
    ...base, id: "demo-2", slug: "sample-2br", name: "Sample 2-bedroom", beds: 2, baths: 1,
    sqft: 850, rent: 1150, available_on: "2027-02-01", status: "coming_soon", sort_order: 2,
    description: "Sample listing for preview.",
  },
  {
    ...base, id: "demo-3", slug: "sample-studio", name: "Sample studio", beds: 0, baths: 1,
    sqft: 450, rent: 795, available_on: null, status: "available", sort_order: 3,
    description: "Sample listing for preview.",
  },
];

export const demoSpecial: Special = {
  id: "demo-special",
  headline: "Example: $250 off your first month",
  details: "Sample special for preview. Set the real offer in the admin.",
  fine_print: "Example only.",
  is_active: true,
  ends_on: null,
  created_at: new Date().toISOString(),
};

const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();
const lead = (o: Partial<Lead>): Lead => ({
  id: "", created_at: ago(1), name: "", phone: "5205550100", email: null, move_in_date: "2027-01-15",
  unit_id: null, unit_label: null, source: "direct", medium: null, campaign: null, referrer: null,
  landing_path: "/", special_id: null, special_headline: demoSpecial.headline, status: "new",
  showing_at: null, last_contacted_at: null, ...o,
});

export const demoLeads: Lead[] = [
  lead({ id: "demo-lead-1", name: "Sample Lead A", source: "banner", medium: "qr", created_at: ago(2) }),
  lead({ id: "demo-lead-2", name: "Sample Lead B", source: "facebook", created_at: ago(30), status: "contacted" }),
  lead({ id: "demo-lead-3", name: "Sample Lead C", source: "zillow", created_at: ago(50), status: "showing_scheduled", unit_label: "Sample 1-bedroom" }),
];
