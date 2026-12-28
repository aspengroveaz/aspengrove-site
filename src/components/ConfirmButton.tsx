"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

/**
 * A submit button for things that can't be undone. The first tap only arms it
 * ("Tap again to delete"); the second tap within a few seconds submits the form.
 */
export function ConfirmButton({ label, confirmLabel, className = "" }: { label: string; confirmLabel: string; className?: string }) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type={armed ? "submit" : "button"}
      disabled={pending}
      onClick={(e) => {
        if (!armed) {
          e.preventDefault();
          setArmed(true);
        }
      }}
      className={`${className} ${armed ? "!bg-red-600 !text-white" : ""}`}
    >
      {pending ? "Deleting…" : armed ? confirmLabel : label}
    </button>
  );
}
