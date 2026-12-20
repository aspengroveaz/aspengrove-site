import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "@/lib/env";
import {
  ATTR_COOKIE, ATTR_MAX_AGE, clip, encodeAttr, sourceFromReferrer, type Attribution,
} from "@/lib/attribution";

export async function proxy(request: NextRequest) {
  const { pathname, searchParams, hostname } = request.nextUrl;

  if (pathname.startsWith("/admin")) return refreshAdminSession(request);

  // Remember where this visitor came from. A tagged link (utm_source / src)
  // always wins; otherwise the first visit's referrer is kept.
  const response = NextResponse.next();
  const tagged = searchParams.get("utm_source") || searchParams.get("src");
  const existing = request.cookies.get(ATTR_COOKIE);
  if (tagged || !existing) {
    const ref = request.headers.get("referer");
    const attr: Attribution = {
      source: clip(tagged?.toLowerCase(), 40) ?? sourceFromReferrer(ref, hostname),
      medium: clip(searchParams.get("utm_medium"), 40),
      campaign: clip(searchParams.get("utm_campaign"), 80),
      referrer: clip(ref),
      landing: clip(pathname + (request.nextUrl.search || "")),
    };
    response.cookies.set(ATTR_COOKIE, encodeAttr(attr), {
      maxAge: ATTR_MAX_AGE, sameSite: "lax", httpOnly: true, path: "/",
    });
  }
  return response;
}

// Keeps team members' login cookies fresh (pattern from @supabase/ssr).
async function refreshAdminSession(request: NextRequest) {
  const url = supabaseUrl();
  const key = supabasePublishableKey();
  let response = NextResponse.next({ request });
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(toSet, headers) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  try {
    await supabase.auth.getClaims();
  } catch (e) {
    console.error("[proxy] session refresh failed", e);
  }
  return response;
}

export const config = {
  // Pages only: skip Next internals, files with an extension, and short-link redirects.
  matcher: ["/((?!_next/|go/|favicon|.*\\.[a-zA-Z0-9]+$).*)"],
};
