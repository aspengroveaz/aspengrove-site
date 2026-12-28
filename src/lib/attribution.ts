// Lead source tracking. The proxy stores where a visitor came from in a cookie;
// the showing form reads it when they submit.

export const ATTR_COOKIE = "ag_attr";
/** Set for 10 minutes after a showing request; holds the first name for /thanks. */
export const THANKS_COOKIE = "ag_thanks";
export const ATTR_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type Attribution = {
  source: string;
  medium?: string;
  campaign?: string;
  referrer?: string;
  landing?: string;
};

/** Short links: aspengroveaz.com/go/<key> (also /qr, /fb, /z, /cl). */
export const SHORT_LINKS: Record<string, { source: string; medium: string }> = {
  banner: { source: "banner", medium: "qr" },
  sign: { source: "banner", medium: "sign" },
  facebook: { source: "facebook", medium: "social" },
  "facebook-ad": { source: "facebook", medium: "paid" },
  zillow: { source: "zillow", medium: "listing" },
  craigslist: { source: "craigslist", medium: "listing" },
  flyer: { source: "flyer", medium: "print" },
};

const REFERRER_SOURCES: [RegExp, string][] = [
  [/facebook\.|fb\.|instagram\./, "facebook"],
  [/zillow\.|trulia\.|hotpads\./, "zillow"],
  [/craigslist\./, "craigslist"],
  [/google\./, "google"],
  [/bing\.|yahoo\.|duckduckgo\./, "search"],
];

export function sourceFromReferrer(ref: string | null, ownHost: string): string {
  if (!ref) return "direct";
  try {
    const host = new URL(ref).hostname;
    if (host === ownHost) return "direct";
    for (const [re, name] of REFERRER_SOURCES) if (re.test(host)) return name;
    return host.replace(/^www\./, "");
  } catch {
    return "direct";
  }
}

export function encodeAttr(a: Attribution) {
  return encodeURIComponent(JSON.stringify(a));
}

export function decodeAttr(v: string | undefined): Attribution | null {
  if (!v) return null;
  try {
    const a = JSON.parse(decodeURIComponent(v));
    return typeof a?.source === "string" ? a : null;
  } catch {
    return null;
  }
}

export const clip = (s: string | null | undefined, n = 200) => (s ? s.slice(0, n) : undefined);
