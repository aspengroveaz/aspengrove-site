"use client";

import { useEffect, useRef, useState } from "react";

type Photo = { src: string; alt: string };

/** Photo grid; tap any photo to open a full-screen viewer you can swipe/arrow through. */
export function Gallery({ photos: all }: { photos: Photo[] }) {
  // Only the best five, on purpose: no "view all" link to pull people away from booking.
  const photos = all.slice(0, 5);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            className={`relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2 aspect-[4/3] md:aspect-auto" : "aspect-[4/3]"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition hover:scale-[1.03]" />
          </button>
        ))}
      </div>
      {open != null && <PhotoViewer photos={photos} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** A unit's photos on its own page: swipe the strip, tap any photo to view it full screen. */
export function UnitPhotoStrip({ name, photos }: { name: string; photos: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const list = photos.map((src, i) => ({ src, alt: `${name}, photo ${i + 1} of ${photos.length}` }));
  return (
    <>
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        {list.map((p, i) => (
          <button key={p.src} type="button" onClick={() => setOpen(i)} className="relative w-[85%] shrink-0 snap-center sm:w-[48%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} loading={i < 2 ? "eager" : "lazy"} className="aspect-[4/3] w-full rounded-3xl object-cover" />
            {i === 0 && photos.length > 1 && (
              <span className="absolute right-3 bottom-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white">
                Swipe or tap · {photos.length} photos
              </span>
            )}
          </button>
        ))}
      </div>
      {open != null && <PhotoViewer photos={list} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Full-screen viewer: swipe on phones, arrow keys on computers, Esc to close. */
function PhotoViewer({ photos, start, onClose }: { photos: Photo[]; start: number; onClose: () => void }) {
  const [open, setOpen] = useState(start);
  const strip = useRef<HTMLDivElement>(null);

  // Keep the viewer scrolled to the current photo (on open and on arrow keys).
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    if (Math.round(el.scrollLeft / el.clientWidth) !== open) el.scrollLeft = el.clientWidth * open;
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, photos.length]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-ink/95" role="dialog" aria-label="Photo viewer">
      <div className="flex items-center justify-between p-4 text-sm text-white">
        <span>{open + 1} / {photos.length}</span>
        <button type="button" onClick={onClose} className="rounded-full bg-white/10 px-4 py-2">Close</button>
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
  );
}
