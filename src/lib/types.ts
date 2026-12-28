export type UnitStatus = "available" | "coming_soon" | "leased";

export type Unit = {
  id: string;
  slug: string;
  name: string;
  beds: number;
  baths: number;
  sqft: number | null;
  rent: number | null;
  deposit: number | null;
  available_on: string | null;
  status: UnitStatus;
  is_public: boolean;
  description: string | null;
  features: string[];
  photos: string[];
  sort_order: number;
};

export type Special = {
  id: string;
  headline: string;
  details: string | null;
  fine_print: string | null;
  is_active: boolean;
  ends_on: string | null;
  created_at: string;
};

export const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "showing_scheduled", label: "Showing scheduled" },
  { value: "showing_completed", label: "Showing done" },
  { value: "applied", label: "Applied" },
  { value: "leased", label: "Leased" },
  { value: "lost", label: "Lost / not interested" },
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number]["value"];

export type Lead = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email: string | null;
  move_in_date: string | null;
  unit_id: string | null;
  unit_label: string | null;
  source: string | null;
  medium: string | null;
  campaign: string | null;
  referrer: string | null;
  landing_path: string | null;
  special_id: string | null;
  special_headline: string | null;
  status: LeadStatus;
  showing_at: string | null;
  last_contacted_at: string | null;
  /** Set when a team member archives the lead (spam, duplicates). Hidden from the normal lists. */
  archived_at?: string | null;
};

export type LeadActivity = {
  id: string;
  lead_id: string;
  created_at: string;
  author: string | null;
  kind: "note" | "status" | "system";
  body: string;
};
