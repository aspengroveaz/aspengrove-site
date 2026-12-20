"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { uploadUnitPhoto } from "@/app/admin/actions";

/** Shrinks phone photos to ~1600px JPEG in the browser, then uploads one at a time. */
async function resize(file: File, max = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("resize failed"))), "image/jpeg", 0.82));
}

export function PhotoUploader({ unitId }: { unitId: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let done = 0;
    for (const f of Array.from(files)) {
      setMsg(`Uploading ${done + 1} of ${files.length}…`);
      try {
        const blob = await resize(f);
        const fd = new FormData();
        fd.set("id", unitId);
        fd.set("photo", new File([blob], "photo.jpg", { type: "image/jpeg" }));
        const r = await uploadUnitPhoto(fd);
        if (r.error) throw new Error(r.error);
        done++;
      } catch (e) {
        setMsg(`Couldn't upload ${f.name}: ${(e as Error).message}`);
        setBusy(false);
        router.refresh();
        return;
      }
    }
    setMsg(`Uploaded ${done} photo${done === 1 ? "" : "s"}.`);
    setBusy(false);
    router.refresh();
  }

  return (
    <div>
      <label className={`btn-ghost cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "Uploading…" : "Add photos"}
        <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
      </label>
      {msg && <p className="mt-2 text-sm text-muted">{msg}</p>}
    </div>
  );
}
