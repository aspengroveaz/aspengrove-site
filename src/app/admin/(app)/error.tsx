"use client";

import { useEffect } from "react";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  const msg = error instanceof Error ? error.message : String(error);
  return (
    <div className="rounded-2xl bg-white p-6 ring-1 ring-red-200">
      <h1 className="text-lg font-semibold text-red-700">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted">{msg}</p>
      <p className="mt-2 text-sm text-muted">
        If this keeps happening, open <a href="/setup-check" className="underline">/setup-check</a> to see which setting needs attention.
      </p>
      <button type="button" onClick={() => retry()} className="btn-primary mt-4 px-5 py-2 text-sm">Try again</button>
    </div>
  );
}
