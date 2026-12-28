"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { property } from "@/content/property";

type Fbq = { (...args: unknown[]): void; callMethod?: (...args: unknown[]) => void; queue: unknown[]; push: Fbq; loaded: boolean; version: string; disablePushState?: boolean };
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

/** Meta's standard loader, run once. Returns false when no pixel is configured. */
function ensurePixel(): boolean {
  const id = property.metaPixelId;
  if (!id) return false;
  if (window.fbq) return true;
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args);
    else n.queue.push(args);
  } as Fbq;
  window.fbq = n;
  if (!window._fbq) window._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = "2.0";
  n.queue = [];
  // We count page views ourselves (below), so Meta's own page-change listener
  // is turned off to avoid counting each in-site click twice.
  n.disablePushState = true;
  const t = document.createElement("script");
  t.async = true;
  t.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(t);
  n("init", id);
  return true;
}

/** Loads the Meta Pixel on the public site and counts a PageView per page. */
export function MetaPixel() {
  const pathname = usePathname();
  useEffect(() => {
    if (ensurePixel()) window.fbq?.("track", "PageView");
  }, [pathname]);
  if (!property.metaPixelId) return null;
  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${property.metaPixelId}&ev=PageView&noscript=1`} />
    </noscript>
  );
}

/** Sends one standard Meta event (e.g. "Lead") when the page it sits on opens. No personal details are sent. */
export function MetaEvent({ name }: { name: string }) {
  useEffect(() => {
    // Once per browser tab, so reloading the page doesn't count twice.
    const key = `ag_px_${name}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    if (ensurePixel()) window.fbq?.("track", name);
  }, [name]);
  return null;
}
