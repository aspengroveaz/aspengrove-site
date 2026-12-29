import type { Metadata } from "next";
import { Logo } from "@/components/site";
import { googleSignInEnabled } from "@/lib/supabase";
import { signInWithGoogle } from "../auth-actions";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Team login", robots: { index: false } };

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  notlisted: "That Google account isn't on the team list. Pick your Aspen Grove account and try again.",
  google: "Google sign-in didn't finish. Please try again, or use your email and password.",
};

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const [google, sp] = await Promise.all([googleSignInEnabled(), searchParams]);
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-sm ring-1 ring-sand-200">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold">Team login</h1>
        <p className="mt-1 mb-6 text-sm text-muted">For Aspen Grove staff only.</p>
        {error && <p className="mb-4 rounded-xl bg-clay-100 px-4 py-3 text-sm font-medium text-clay-600" role="alert">{error}</p>}
        {google && (
          <>
            <form action={signInWithGoogle}>
              <button className="flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3 font-semibold ring-1 ring-sand-200 hover:bg-sand-50">
                <GoogleMark />
                Sign in with Google
              </button>
            </form>
            <p className="my-5 flex items-center gap-3 text-xs text-muted before:h-px before:flex-1 before:bg-sand-200 after:h-px after:flex-1 after:bg-sand-200">
              or use a password
            </p>
          </>
        )}
        <LoginForm />
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
