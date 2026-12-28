"use server";

import { after } from "next/server";
import { cookies } from "next/headers";
import { THANKS_COOKIE } from "@/lib/attribution";
import { redirect } from "next/navigation";
import { DEMO_MODE, db } from "@/lib/supabase";
import { ATTR_COOKIE, decodeAttr } from "@/lib/attribution";
import { getActiveSpecial } from "@/lib/data";
import { alertRecipients, esc, sendEmail } from "@/lib/email";
import { dateOnly, phoneDisplay, todayInTucson } from "@/lib/format";
import { CONSENT_TEXT, property } from "@/content/property";

export type LeadFormState = { error?: string; fields?: Record<string, string> };

export async function submitLead(_prev: LeadFormState, form: FormData): Promise<LeadFormState> {
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const phoneRaw = String(form.get("phone") ?? "");
  let phone = phoneRaw.replace(/\D/g, "");
  if (phone.length === 11 && phone.startsWith("1")) phone = phone.slice(1);
  const moveIn = String(form.get("move_in_date") ?? "");
  const unitId = String(form.get("unit_id") ?? "");
  const fields = { name, phone: phoneRaw, move_in_date: moveIn, unit_id: unitId };

  // Simple spam checks: hidden field must stay empty and a human takes > 2s.
  const startedAt = Number(form.get("t") ?? 0);
  if (form.get("company") || (startedAt && Date.now() - startedAt < 2000)) {
    redirect("/thanks");
  }

  if (name.length < 2) return { error: "Please enter your name.", fields };
  if (phone.length !== 10) return { error: "Please enter a 10-digit mobile number.", fields };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(moveIn) || moveIn < todayInTucson())
    return { error: "Please choose a move-in date that is today or later.", fields };

  const attr = decodeAttr((await cookies()).get(ATTR_COOKIE)?.value);
  const special = await getActiveSpecial();

  let unitLabel: string | null = null;
  if (!DEMO_MODE) {
    let unit: { id: string; name: string } | null = null;
    if (/^[0-9a-f-]{36}$/.test(unitId)) {
      const { data } = await db().from("units").select("id,name").eq("id", unitId).maybeSingle();
      unit = data;
    }
    unitLabel = unit?.name ?? null;

    const { data: lead, error } = await db()
      .from("leads")
      .insert({
        name,
        phone,
        move_in_date: moveIn,
        unit_id: unit?.id ?? null,
        unit_label: unitLabel,
        source: attr?.source ?? "direct",
        medium: attr?.medium ?? null,
        campaign: attr?.campaign ?? null,
        referrer: attr?.referrer ?? null,
        landing_path: attr?.landing ?? null,
        special_id: special?.id ?? null,
        special_headline: special?.headline ?? null,
        contact_consent: true,
        consent_text: CONSENT_TEXT,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[lead] insert failed", error);
      return {
        error: property.phoneDisplay
          ? `Sorry, something went wrong. Please call or text us at ${property.phoneDisplay}.`
          : "Sorry, something went wrong. Please try again.",
        fields,
      };
    }

    // Email the team after the response is sent so the visitor never waits on it.
    after(() =>
      notifyTeam({ id: lead.id, name, phone, moveIn, unitLabel, source: attr?.source ?? "direct", medium: attr?.medium, special: special?.headline }).catch(
        (e) => console.error("[lead] alert email failed", e),
      ),
    );
  }

  // The first name rides in a short-lived cookie, not the address, so it never
  // ends up in a URL that analytics or ad pixels can read.
  (await cookies()).set(THANKS_COOKIE, encodeURIComponent(name.split(" ")[0].slice(0, 40)) || "-", {
    path: "/thanks", maxAge: 600, httpOnly: true, sameSite: "lax",
  });
  redirect("/thanks");
}

async function notifyTeam(l: {
  id: string; name: string; phone: string; moveIn: string; unitLabel: string | null;
  source: string; medium?: string; special?: string | null;
}) {
  const adminUrl = `${property.siteUrl}/admin/leads/${l.id}`;
  const src = l.medium ? `${l.source} (${l.medium})` : l.source;
  const rows: [string, string][] = [
    ["Name", l.name],
    ["Mobile", phoneDisplay(l.phone)],
    ["Move-in", dateOnly(l.moveIn)],
    ["Unit", l.unitLabel ?? "Not specified"],
    ["Source", src],
    ["Special shown", l.special ?? "None"],
  ];
  const text = [
    `New showing request from the website.`,
    ``,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ``,
    `They were shown the booking calendar. If no showing is booked soon, call or text them from Google Voice.`,
    `Open the lead: ${adminUrl}`,
  ].join("\n");
  const html = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;color:#1f2a24">
      <p><strong>New showing request</strong> from the website.</p>
      <table cellpadding="6" style="border-collapse:collapse">
        ${rows.map(([k, v]) => `<tr><td style="color:#5d665f">${k}</td><td><strong>${esc(v)}</strong></td></tr>`).join("")}
      </table>
      <p><a href="tel:+1${l.phone}">Call ${esc(phoneDisplay(l.phone))}</a></p>
      <p>They were shown the booking calendar. If no showing is booked soon, call or text them from Google Voice.</p>
      <p><a href="${adminUrl}" style="background:#2f5240;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none">Open lead</a></p>
    </div>`;
  await sendEmail({
    to: alertRecipients(),
    subject: `New lead: ${l.name}, move-in ${dateOnly(l.moveIn, { year: undefined })} (${src})`,
    text,
    html,
  });
}
