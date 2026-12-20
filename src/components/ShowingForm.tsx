"use client";

import { useActionState, useState } from "react";
import { submitLead, type LeadFormState } from "@/app/(site)/actions";
import { CONSENT_TEXT } from "@/content/property";

type UnitOption = { id: string; label: string };

export function ShowingForm({
  units,
  defaultUnitId = "",
  minDate,
}: {
  units: UnitOption[];
  defaultUnitId?: string;
  minDate: string;
}) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(submitLead, {});
  const [startedAt] = useState(() => Date.now());
  const f = state.fields ?? {};

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="t" value={startedAt} />
      {/* Honeypot: real visitors never see or fill this */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Company <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label htmlFor="name" className="label">Your name</label>
        <input id="name" name="name" required autoComplete="name" defaultValue={f.name} className="field" placeholder="First and last name" />
      </div>
      <div>
        <label htmlFor="phone" className="label">Mobile number</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" defaultValue={f.phone} className="field" placeholder="(520) 555-0123" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="move_in_date" className="label">Desired move-in date</label>
          <input id="move_in_date" name="move_in_date" type="date" required min={minDate} defaultValue={f.move_in_date} className="field" />
        </div>
        <div>
          <label htmlFor="unit_id" className="label">Apartment <span className="font-normal text-muted">(optional)</span></label>
          <select id="unit_id" name="unit_id" defaultValue={f.unit_id ?? defaultUnitId} className="field">
            <option value="">Not sure yet</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
        </div>
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl bg-clay-50 px-4 py-3 text-sm font-medium text-clay-600">{state.error}</p>
      )}

      <button type="submit" disabled={pending} className="btn-accent w-full py-4 text-lg">
        {pending ? "Sending…" : "Request a showing"}
      </button>
      <p className="text-xs leading-relaxed text-muted">{CONSENT_TEXT}</p>
    </form>
  );
}
