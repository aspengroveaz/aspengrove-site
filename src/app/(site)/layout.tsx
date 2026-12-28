import { Footer, Header, MobileActionBar } from "@/components/site";
import { MetaPixel } from "@/components/MetaPixel";
import { DEMO_MODE } from "@/lib/supabase";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {DEMO_MODE && (
        <div className="bg-ink px-4 py-1.5 text-center text-xs text-white">
          Preview mode: showing sample data. Connect Supabase to show real units.
        </div>
      )}
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileActionBar />
      <MetaPixel />
    </>
  );
}
