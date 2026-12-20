"use client";

import { useEffect, useRef, useState } from "react";

type Photo = { src: string; alt: string };

/** Photo grid; tap any photo to open a full-screen viewer you can swipe/arrow through. */
export function Gallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);

  // Keep the viewer scrolled to the current photo (on open and on arrow keys).
  useEffect(() => {
    const el = strip.current;
    if (open == null || !el) return;
    if (Math.round(el.scrollLeft / el.clientWidth) !== open) el.scrollLeft = el.clientWidth * open;
  }, [open]);
  const shown = photos.slice(0, 5);
  const extra = photos.length - shown.length;

  useEffect(() => {
    if (open == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => ((i ?? 0) + 1) % photos.length);
      if (e.key === "ArrowLeft") setOpen((i) => ((i ?? 0) - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, photos.length]);

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">
        {shown.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            className={`relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2 aspect-[4/3] md:aspect-auto" : "aspect-[4/3]"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition hover:scale-[1.03]" />
            {i === shown.length - 1 && extra > 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-lg font-semibold text-white">
                +{extra} photos
              </span>
            )}
          </button>
        ))}
      </div>
      {photos.length > 1 && (
        <button type="button" onClick={() => setOpen(0)} className="btn-ghost mt-4">
          View all {photos.length} photos
        </button>
      )}

      {open != null && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ink/95" role="dialog" aria-label="Photo viewer">
          <div className="flex items-center justify-between p-4 text-sm text-white">
            <span>{open + 1} / {photos.length}</span>
            <button type="button" onClick={() => setOpen(null)} className="rounded-full bg-white/10 px-4 py-2">Close</button>
          </div>
          <div className="flex flex-1 snap-x snap-mandatory overflow-x-auto" ref={strip}
            onScroll={(e) => {
              const el = e.currentTarget;
              const i = Math.round(el.scrollLeft / el.clientWidth);
              if (i !== open) setOpen(i);
            }}>
            {photos.map((p) => (
              <div key={p.src} className="flex w-full shrink-0 snap-center items-center justify-center p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.alt} loading="lazy" className="max-h-full max-w-full rounded-lg object-contain" />
              </div>
            ))}
          </div>
          <p className="p-4 text-center text-sm text-white/80">{photos[open]?.alt}</p>
        </div>
      )}
    </>
  );
}
