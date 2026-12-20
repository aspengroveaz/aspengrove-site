import type { Metadata } from "next";
import { Logo } from "@/components/site";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Team login", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-sm ring-1 ring-sand-200">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold">Team login</h1>
        <p className="mt-1 mb-6 text-sm text-muted">For Aspen Grove staff only.</p>
        <LoginForm />
      </div>
    </div>
  );
}
