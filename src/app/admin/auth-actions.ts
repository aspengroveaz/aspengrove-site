"use server";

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

export async function signOut() {
  if (!DEMO_MODE) await (await authClient()).auth.signOut();
  redirect("/admin/login");
}
