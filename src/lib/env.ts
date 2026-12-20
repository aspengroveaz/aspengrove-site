// Small helpers for reading settings that people paste into Netlify by hand.

/** Accepts "https://xyz.supabase.co", with or without a trailing "/" or "/rest/v1/". */
export function supabaseUrl(): string | undefined {
  const raw = process.env.SUPABASE_URL?.trim();
  if (!raw) return undefined;
  try {
    return new URL(raw.startsWith("http") ? raw : `https://${raw}`).origin;
  } catch {
    return undefined;
  }
}

export const supabasePublishableKey = () => process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || undefined;
export const supabaseSecretKey = () => process.env.SUPABASE_SECRET_KEY?.trim() || undefined;
