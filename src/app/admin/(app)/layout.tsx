import type { Metadata } from "next";
import Link from "next/link";
import { DEMO_MODE, requireAdmin } from "@/lib/supabase";
import { LeafMark } from "@/components/site";
import { signOut } from "../auth-actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  return (
    <div className="min-h-screen bg-sand-50">
      <header className="sticky top-0 z-20 border-b border-sand-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-4 py-2 text-sm font-medium">
          <Link href="/admin" className="mr-2 flex shrink-0 items-center gap-1.5 text-grove-800">
            <LeafMark className="h-6 w-6" />
            <span className="hidden font-display font-semibold sm:inline">Aspen Grove</span>
          </Link>
          <NavLink href="/admin">Leads</NavLink>
          <NavLink href="/admin/units">Units</NavLink>
          <NavLink href="/admin/special">Special</NavLink>
          <Link href="/" className="shrink-0 rounded-full px-3 py-2 text-muted hover:bg-sand-100" target="_blank">Site ↗</Link>
          <form action={signOut} className="ml-auto shrink-0">
            <button className="rounded-full px-3 py-2 text-muted hover:bg-sand-100" title={email}>Sign out</button>
          </form>
        </div>
      </header>
      {DEMO_MODE && (
        <p className="bg-ink px-4 py-1.5 text-center text-xs text-white">Preview mode: sample data, saving is disabled.</p>
      )}
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="shrink-0 rounded-full px-3 py-2 hover:bg-sand-100">{children}</Link>;
}
