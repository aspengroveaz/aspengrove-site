import { NextResponse, type NextRequest } from "next/server";
import { adminEmails, authClient, db, DEMO_MODE } from "@/lib/supabase";

/**
 * Google sends the team member back here after "Sign in with Google".
 * We swap the one-time code for a login, then let in only emails on the team list.
 */
export async function GET(request: NextRequest) {
  const origin = siteOrigin(request);
  const to = (path: string) => NextResponse.redirect(new URL(path, origin));
  if (DEMO_MODE) return to("/admin");

  const code = request.nextUrl.searchParams.get("code");
  if (!code) return to("/admin/login?error=google");

  const supabase = await authClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    console.error("[google sign-in] code exchange failed", error?.message);
    return to("/admin/login?error=google");
  }

  const email = data.user.email?.toLowerCase() ?? "";
  if (!adminEmails().includes(email)) {
    // Not on the team list: sign them straight back out, and remove the account
    // Supabase just created for them so the user list holds team members only.
    await supabase.auth.signOut();
    const isNew = Date.now() - new Date(data.user.created_at).getTime() < 5 * 60_000;
    if (isNew) await db().auth.admin.deleteUser(data.user.id).catch(() => {});
    return to("/admin/login?error=notlisted");
  }
  return to("/admin");
}

/** The address the visitor used (Netlify sits in front, so trust its forwarded host). */
function siteOrigin(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? (host?.startsWith("localhost") || host?.startsWith("127.") ? "http" : "https");
  return host ? `${proto}://${host}` : request.nextUrl.origin;
}
