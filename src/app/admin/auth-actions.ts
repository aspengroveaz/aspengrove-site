"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminEmails, authClient, DEMO_MODE } from "@/lib/supabase";

export async function signIn(_prev: { error?: string; email?: string }, form: FormData): Promise<{ error?: string; email?: string }> {
  if (DEMO_MODE) redirect("/admin");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!adminEmails().includes(email)) return { error: "That email isn't on the team list.", email };
  const supabase = await authClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Wrong email or password.", email };
  redirect("/admin");
}

/** Starts "Sign in with Google": sends the browser to Google, which returns to /admin/auth/callback. */
export async function signInWithGoogle() {
  if (DEMO_MODE) redirect("/admin");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const supabase = await authClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${proto}://${host}/admin/auth/callback`,
      // Always show Google's account chooser: the office computer may be signed in to several accounts.
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) redirect("/admin/login?error=google");
  redirect(data.url);
}

export async function signOut() {
  if (!DEMO_MODE) await (await authClient()).auth.signOut();
  redirect("/admin/login");
}
