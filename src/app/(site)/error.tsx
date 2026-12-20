"use client";

import { useEffect } from "react";
import { property, telHref } from "@/content/property";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="font-display text-3xl font-semibold text-grove-800">Sorry, this page didn&apos;t load.</h1>
      <p className="mt-3 text-muted">
        Please try again{telHref ? <> or call or text us at <a href={telHref} className="font-semibold text-ink underline">{property.phoneDisplay}</a></> : null}.
      </p>
      <button type="button" onClick={() => retry()} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
