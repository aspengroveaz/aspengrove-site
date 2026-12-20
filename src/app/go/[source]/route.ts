import { NextResponse, type NextRequest } from "next/server";
import { SHORT_LINKS } from "@/lib/attribution";

// aspengroveaz.com/go/banner -> /?utm_source=banner&utm_medium=qr
export async function GET(request: NextRequest, ctx: RouteContext<"/go/[source]">) {
  const { source } = await ctx.params;
  const link = SHORT_LINKS[source.toLowerCase()] ?? { source: source.toLowerCase().slice(0, 40), medium: "link" };
  const to = new URL("/", request.url);
  to.searchParams.set("utm_source", link.source);
  to.searchParams.set("utm_medium", link.medium);
  return NextResponse.redirect(to, 302);
}
