"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

/**
 * A save bar that stays in view while you scroll a long form, so the Save
 * button is always in reach and it is always clear whether edits are saved.
 * Render it as the first thing inside the <form> it saves (a card with p-5).
 */
export function SaveBar({ label, justSaved = false, isNew = false }: { label: string; justSaved?: boolean; isNew?: boolean }) {
  const { pending } = useFormStatus();
  const [dirty, setDirty] = useState(false);
  const marker = useRef<HTMLDivElement>(null);

  // Any typing, ticking or picking in the form counts as an unsaved change.
  useEffect(() => {
    const form = marker.current?.closest("form");
    if (!form) return;
    const mark = () => setDirty(true);
    form.addEventListener("input", mark);
    form.addEventListener("change", mark);
    return () => {
      form.removeEventListener("input", mark);
      form.removeEventListener("change", mark);
    };
  }, []);

  // Warn before leaving the page with unsaved edits (not while saving).
  useEffect(() => {
    if (!dirty || pending) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pending]);

  const status = pending
    ? { text: "Saving…", tone: "text-muted" }
    : dirty
      ? { text: "Unsaved changes", tone: "text-clay-600" }
      : justSaved
        ? { text: "✓ All changes saved", tone: "text-grove-700" }
        : { text: isNew ? "Not saved yet" : "No changes to save", tone: "text-muted" };

  // Pinned under the admin menu, not at the bottom of the screen: the host's
  // "Powered by Netlify" badge sits bottom-right on phones and would cover it.
  return (
    <div
      ref={marker}
      className="sticky top-[var(--admin-nav-h,3.25rem)] z-10 -mx-5 -mt-5 flex items-center justify-between gap-3 rounded-t-2xl border-b border-sand-200 bg-white/95 px-5 py-3 backdrop-blur"
    >
      <p className={`text-sm font-semibold ${status.tone}`} role="status" aria-live="polite">{status.text}</p>
      <button className="btn-primary shrink-0 !px-6 !py-2.5 whitespace-nowrap" disabled={pending}>{pending ? "Saving…" : label}</button>
    </div>
  );
}
