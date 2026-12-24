"use client";

import { useActionState } from "react";
import { signIn } from "../auth-actions";

export function LoginForm() {
  // The form clears after each try, so put the email back and let them retype only the password.
  const [state, action, pending] = useActionState(signIn, {} as { error?: string; email?: string });
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      {state.error && <p className="text-sm font-medium text-clay-600">{state.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
