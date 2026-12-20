"use client";

import { useRef, useState, useTransition } from "react";
import { changeUnitPhoto, reorderUnitPhotos } from "@/app/admin/actions";

// Unit photos you can drag into a new order. Drag with the ⠿ handle, so on a
// phone the rest of the photo still scrolls the page normally.
export function PhotoGrid({ unitId, photos: initial }: { unitId: string; photos: string[] }) {
  const [photos, setPhotos] = useState(initial);
  const [dragging, setDragging] = useState<string | null>(null);
  const [status, setStatus] = useState<"" | "saving" | "saved" | "error">("");
  const [, startTransition] = useTransition();
  const gridRef = useRef<HTMLDivElement>(null);
  const startOrder = useRef<string[]>(initial);

  function targetIndex(x: number, y: number) {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-photo]");
    if (!el || !gridRef.current?.contains(el)) return -1;
    return photos.indexOf(el.dataset.photo!);
  }

  function onPointerDown(e: React.PointerEvent, url: string) {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    startOrder.current = photos;
    setDragging(url);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    const to = targetIndex(e.clientX, e.clientY);
    const from = photos.indexOf(dragging);
    if (to < 0 || to === from) return;
    const next = photos.filter((p) => p !== dragging);
    next.splice(to, 0, dragging);
    setPhotos(next);
  }

  function onPointerUp() {
    if (!dragging) return;
    setDragging(null);
    if (photos.join() === startOrder.current.join()) return;
    save(photos);
  }

  function move(url: string, by: number) {
    const i = photos.indexOf(url);
    const j = i + by;
    if (j < 0 || j >= photos.length) return;
    const next = [...photos];
    [next[i], next[j]] = [next[j], next[i]];
    setPhotos(next);
    save(next);
  }

  function save(order: string[]) {
    setStatus("saving");
    startTransition(async () => {
      try {
        const res = await reorderUnitPhotos(unitId, order);
        setStatus(res.ok ? "saved" : "error");
      } catch {
        setStatus("error");
      }
    });
  }

  return (
    <>
      <p className="mb-3 min-h-5 text-sm text-muted">
        {status === "saving" && "Saving new order…"}
        {status === "saved" && "New order saved."}
        {status === "error" && <span className="text-red-700">Couldn&apos;t save the order. Reload the page and try again.</span>}
        {!status && photos.length > 1 && "Drag a photo by its ⠿ handle to change the order."}
      </p>
      <div ref={gridRef} className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        {photos.map((p, i) => (
          <div
            key={p}
            data-photo={p}
            className={`relative overflow-hidden rounded-xl bg-white ring-1 transition ${dragging === p ? "z-10 scale-[1.03] opacity-80 shadow-lg ring-2 ring-grove-600" : "ring-sand-200"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p} alt="" draggable={false} className="pointer-events-none aspect-[4/3] w-full select-none object-cover" />
            {i === 0 && <span className="absolute top-2 left-2 rounded-full bg-grove-700 px-2 py-0.5 text-xs font-semibold text-white">Cover</span>}
            {photos.length > 1 && (
              <button
                type="button"
                aria-label="Drag to reorder"
                onPointerDown={(e) => onPointerDown(e, p)}
                className="absolute top-2 right-2 flex h-10 w-10 cursor-grab touch-none items-center justify-center rounded-full bg-white/90 text-lg text-ink shadow active:cursor-grabbing"
              >
                ⠿
              </button>
            )}
            <div className="flex text-xs">
              <button type="button" onClick={() => move(p, -1)} disabled={i === 0} className="px-3 py-2 hover:bg-sand-100 disabled:opacity-30" aria-label="Move earlier">←</button>
              <form action={changeUnitPhoto} className="flex-1">
                <input type="hidden" name="id" value={unitId} />
                <input type="hidden" name="url" value={p} />
                <input type="hidden" name="op" value="remove" />
                <button className="w-full py-2 hover:bg-sand-100">Remove</button>
              </form>
              <button type="button" onClick={() => move(p, 1)} disabled={i === photos.length - 1} className="px-3 py-2 hover:bg-sand-100 disabled:opacity-30" aria-label="Move later">→</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
