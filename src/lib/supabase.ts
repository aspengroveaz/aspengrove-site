import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { supabasePublishableKey, supabaseSecretKey, supabaseUrl } from "./env";

const url = supabaseUrl();
const publishableKey = supabasePublishableKey();
const secretKey = supabaseSecretKey();

/** True when Supabase is not configured: the site shows sample data (local preview only). */
export const DEMO_MODE = !url || !publishableKey || !secretKey;

let _db: SupabaseClient | null = null;

/** Server-only client with full access. Never send this to the browser. */
export function db() {
  if (DEMO_MODE) throw new Error("Supabase is not configured");
  _db ??= createClient(url!, secretKey!, { auth: { persistSession: false } });
  return _db;
}

/** Client bound to the signed-in team member's cookies (auth only). */
export async function authClient() {
  const store = await cookies();
  return createServerClient(url!, publishableKey!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component; the proxy refreshes cookies instead.
        }
      },
    },
  });
}

export function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Returns the signed-in team member's email, or sends them to the login page. */
export async function requireAdmin(): Promise<string> {
  if (DEMO_MODE) return "demo@preview";
  const supabase = await authClient();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email || !adminEmails().includes(email)) redirect("/admin/login");
  return email;
}

/** True when "Sign in with Google" is switched on in Supabase (Authentication > Sign In / Providers). */
export async function googleSignInEnabled(): Promise<boolean> {
  if (DEMO_MODE) return false;
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: publishableKey! }, next: { revalidate: 60 } });
    if (!res.ok) return false;
    const settings = (await res.json()) as { external?: { google?: boolean } };
    return Boolean(settings.external?.google);
  } catch {
    return false;
  }
}
