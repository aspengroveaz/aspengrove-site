"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEMO_MODE, db, requireAdmin } from "@/lib/supabase";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/types";
import { slugify } from "@/lib/format";

const BUCKET = "unit-photos";
const isId = (s: string) => /^[0-9a-f-]{36}$/.test(s);

async function guard() {
  const who = await requireAdmin();
  if (DEMO_MODE) throw new Error("Preview mode: connect Supabase to save changes.");
  return who;
}

const str = (form: FormData, k: string) => String(form.get(k) ?? "").trim();
const intOrNull = (form: FormData, k: string) => {
  const v = str(form, k).replace(/[$,\s]/g, "");
  return v === "" || Number.isNaN(Number(v)) ? null : Math.round(Number(v));
};

// ---------------------------------------------------------------- Leads

export async function setLeadStatus(form: FormData) {
  const who = await guard();
  const id = str(form, "id");
  const status = str(form, "status") as LeadStatus;
  const label = LEAD_STATUSES.find((s) => s.value === status)?.label;
  if (!isId(id) || !label) return;

  const patch: Record<string, unknown> = { status };
  if (status === "contacted") patch.last_contacted_at = new Date().toISOString();
  const showingAt = str(form, "showing_at"); // datetime-local in Tucson time
  if (status === "showing_scheduled" && showingAt) patch.showing_at = new Date(`${showingAt}:00-07:00`).toISOString();

  await db().from("leads").update(patch).eq("id", id).throwOnError();
  await db().from("lead_activity").insert({ lead_id: id, author: who, kind: "status", body: `Status set to ${label}` }).throwOnError();
  revalidatePath("/admin", "layout");
}

export async function markContacted(form: FormData) {
  const who = await guard();
  const id = str(form, "id");
  if (!isId(id)) return;
  const { data } = await db().from("leads").select("status").eq("id", id).single();
  const patch: Record<string, unknown> = { last_contacted_at: new Date().toISOString() };
  if (data?.status === "new") patch.status = "contacted";
  await db().from("leads").update(patch).eq("id", id).throwOnError();
  await db().from("lead_activity").insert({ lead_id: id, author: who, kind: "status", body: "Reached out (call/text)" }).throwOnError();
  revalidatePath("/admin", "layout");
}

export async function addLeadNote(form: FormData) {
  const who = await guard();
  const id = str(form, "id");
  const body = str(form, "body").slice(0, 2000);
  if (!isId(id) || !body) return;
  await db().from("lead_activity").insert({ lead_id: id, author: who, kind: "note", body }).throwOnError();
  revalidatePath(`/admin/leads/${id}`);
}

/** Archive hides a lead from the working lists (it can be restored). */
export async function archiveLead(form: FormData) {
  const who = await guard();
  const id = str(form, "id");
  const archive = str(form, "archive") !== "0";
  if (!isId(id)) return;
  const { error } = await db().from("leads").update({ archived_at: archive ? new Date().toISOString() : null }).eq("id", id);
  // The archived_at column was added after launch; say so plainly if it isn't there yet.
  if (error) redirect("/admin?notice=archive-setup");
  await db().from("lead_activity").insert({ lead_id: id, author: who, kind: "status", body: archive ? "Archived" : "Restored from archive" }).throwOnError();
  revalidatePath("/admin", "layout");
  if (str(form, "back") === "list") redirect(archive ? "/admin?notice=archived" : "/admin?view=archived&notice=restored");
}

/** Delete removes a lead and its notes for good (spam, test entries). */
export async function deleteLead(form: FormData) {
  await guard();
  const id = str(form, "id");
  if (!isId(id)) return;
  await db().from("leads").delete().eq("id", id).throwOnError(); // notes go with it (cascade)
  revalidatePath("/admin", "layout");
  redirect(`/admin?${str(form, "view") === "archived" ? "view=archived&" : ""}notice=deleted`);
}

// ---------------------------------------------------------------- Units

export async function saveUnit(form: FormData) {
  await guard();
  const id = str(form, "id");
  const name = str(form, "name");
  if (!name) throw new Error("Unit name is required");
  const status = str(form, "status");
  const row = {
    name,
    slug: await freeSlug(slugify(str(form, "slug") || name) || "unit", id),
    beds: intOrNull(form, "beds") ?? 1,
    baths: Number(str(form, "baths") || 1),
    sqft: intOrNull(form, "sqft"),
    rent: intOrNull(form, "rent"),
    deposit: intOrNull(form, "deposit"),
    available_on: str(form, "available_on") || null,
    status: ["available", "coming_soon", "leased"].includes(status) ? status : "available",
    is_public: form.get("is_public") === "on",
    description: str(form, "description") || null,
    features: str(form, "features").split("\n").map((s) => s.trim()).filter(Boolean),
    sort_order: intOrNull(form, "sort_order") ?? 0,
  };

  let savedId = id;
  if (isId(id)) {
    await db().from("units").update(row).eq("id", id).throwOnError();
  } else {
    const { data } = await db().from("units").insert(row).select("id").single().throwOnError();
    savedId = data.id;
  }
  revalidatePath("/", "layout");
  redirect(`/admin/units/${savedId}?saved=${Date.now()}`);
}

/** A web address no other unit uses: "unit-12", or "unit-12-2" if that is taken. */
async function freeSlug(base: string, selfId: string) {
  const { data } = await db().from("units").select("id,slug").like("slug", `${base}%`);
  const taken = new Set((data ?? []).filter((u) => u.id !== selfId).map((u) => u.slug as string));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// Copy a unit (details, features and photos) as a hidden draft, then open it.
export async function duplicateUnit(form: FormData) {
  await guard();
  const id = str(form, "id");
  if (!isId(id)) return;
  const { data: src } = await db().from("units").select("*").eq("id", id).single().throwOnError();
  const name = `${src.name} (copy)`;
  const { data } = await db()
    .from("units")
    .insert({
      name,
      slug: await freeSlug(slugify(name) || "unit", ""),
      beds: src.beds,
      baths: src.baths,
      sqft: src.sqft,
      rent: src.rent,
      deposit: src.deposit,
      available_on: src.available_on,
      status: src.status === "leased" ? "available" : src.status,
      is_public: false,
      description: src.description,
      features: src.features,
      photos: src.photos,
      sort_order: src.sort_order,
    })
    .select("id")
    .single()
    .throwOnError();
  revalidatePath("/admin/units");
  redirect(`/admin/units/${data.id}?copied=1`);
}

export async function deleteUnit(form: FormData) {
  await guard();
  const id = str(form, "id");
  if (!isId(id) || form.get("confirm") !== "on") return;
  const { data } = await db().from("units").select("photos").eq("id", id).single();
  await db().from("units").delete().eq("id", id).throwOnError();
  await removeUnusedPhotos((data?.photos ?? []) as string[]);
  revalidatePath("/", "layout");
  redirect("/admin/units");
}

/** Called once per photo from the browser after it has been resized. */
export async function uploadUnitPhoto(form: FormData): Promise<{ error?: string }> {
  try {
    await guard();
  } catch (e) {
    return { error: (e as Error).message };
  }
  const id = str(form, "id");
  const file = form.get("photo");
  if (!isId(id) || !(file instanceof File) || !file.type.startsWith("image/")) return { error: "Not an image" };

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await db().storage.from(BUCKET).upload(path, file, { contentType: file.type });
  if (error) return { error: error.message };
  const url = db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

  const { data } = await db().from("units").select("photos").eq("id", id).single();
  await db().from("units").update({ photos: [...((data?.photos ?? []) as string[]), url] }).eq("id", id).throwOnError();
  revalidatePath("/", "layout");
  return {};
}

export async function changeUnitPhoto(form: FormData) {
  await guard();
  const id = str(form, "id");
  const url = str(form, "url");
  const op = str(form, "op");
  if (!isId(id)) return;
  const { data } = await db().from("units").select("photos").eq("id", id).single();
  let photos = (data?.photos ?? []) as string[];
  if (op === "cover") photos = [url, ...photos.filter((p) => p !== url)];
  if (op === "remove") {
    photos = photos.filter((p) => p !== url);
  }
  await db().from("units").update({ photos }).eq("id", id).throwOnError();
  if (op === "remove") await removeUnusedPhotos([url]);
  revalidatePath("/", "layout");
}

// Save a new photo order from drag-and-drop. Only reorders: the set of photos must match.
export async function reorderUnitPhotos(id: string, order: string[]) {
  await guard();
  if (!isId(id)) return { ok: false };
  const { data } = await db().from("units").select("photos").eq("id", id).single();
  const current = (data?.photos ?? []) as string[];
  const same = order.length === current.length && [...order].sort().join("\n") === [...current].sort().join("\n");
  if (!same) return { ok: false };
  await db().from("units").update({ photos: order }).eq("id", id).throwOnError();
  revalidatePath("/", "layout");
  return { ok: true };
}

// Copies share photo files, so delete a file only once no unit uses it.
async function removeUnusedPhotos(urls: string[]) {
  for (const url of urls) {
    const path = storagePath(url);
    if (!path) continue;
    const { count } = await db().from("units").select("id", { count: "exact", head: true }).contains("photos", [url]);
    if (count === 0) await db().storage.from(BUCKET).remove([path]);
  }
}

function storagePath(url: string) {
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

// ---------------------------------------------------------------- Specials

export async function saveSpecial(form: FormData) {
  await guard();
  const id = str(form, "id");
  const headline = str(form, "headline");
  if (!headline) throw new Error("Headline is required");
  const row = {
    headline,
    details: str(form, "details") || null,
    fine_print: str(form, "fine_print") || null,
    ends_on: str(form, "ends_on") || null,
  };
  const makeActive = form.get("activate") === "on";

  const asNew = form.get("as_new") === "1"; // "Save as a new special" while editing

  let savedId = id;
  if (isId(id) && !asNew) {
    await db().from("specials").update(row).eq("id", id).throwOnError();
    // Unticking "show on the website" while editing the live special turns it off.
    if (!makeActive) await db().from("specials").update({ is_active: false }).eq("id", id).throwOnError();
  } else {
    const { data } = await db().from("specials").insert(row).select("id").single().throwOnError();
    savedId = data.id;
  }
  if (makeActive) await activate(savedId);
  revalidatePath("/", "layout");
  redirect(`/admin/special?saved=${Date.now()}`);
}

export async function setSpecialActive(form: FormData) {
  await guard();
  const id = str(form, "id");
  if (!isId(id)) return;
  if (form.get("active") === "1") await activate(id);
  else await db().from("specials").update({ is_active: false }).eq("id", id).throwOnError();
  revalidatePath("/", "layout");
}

async function activate(id: string) {
  // Only one special runs at a time.
  await db().from("specials").update({ is_active: false }).eq("is_active", true).neq("id", id).throwOnError();
  await db().from("specials").update({ is_active: true }).eq("id", id).throwOnError();
}
