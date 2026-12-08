"use client";

import { useEffect, useRef, useState } from "react";
import Media from "@/components/Media";
import { useReducedMotion } from "@/components/blocks/Hero";
import type { BlockProps } from ".";

/** Pixels per frame while the strip moves on its own. */
const SPEED = 0.5;

/** A repeating pattern of tile shapes, so the masonry alternates: big, wide, small, small, tall. */
const SHAPES = ["col-span-2 row-span-2", "col-span-2", "", "", "row-span-2"];

/**
 * Many images (docs/DATABASE.md "gallery"); on a project page the server puts the project's
 * `pics` first (docs/API.md). A horizontal masonry strip that scrolls itself back and forth until
 * the visitor touches, wheels, drags or tabs into it, then scrolls by hand only. Reduced motion:
 * it never moves on its own. A click shows the image full screen, with its `desc`.
 */
export default function Gallery({ block }: BlockProps<"gallery">) {
  const { title, items } = block;
  const motionAllowed = useReducedMotion() === false;
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || !motionAllowed || touched) return;
    // A float position of our own: browsers may round scrollLeft, which would stall half-pixel steps.
    let x = strip.scrollLeft;
    let direction = 1;
    let frame = requestAnimationFrame(function step() {
      const end = strip.scrollWidth - strip.clientWidth;
      if (end <= 0) return; // nothing to scroll: stop the loop
      x = Math.min(Math.max(x + direction * SPEED, 0), end);
      if (x === end || x === 0) direction = x === 0 ? 1 : -1;
      strip.scrollLeft = x;
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [motionAllowed, touched]);

  useEffect(() => {
    if (open !== null) dialogRef.current?.showModal?.();
  }, [open]);

  const stop = () => setTouched(true);
  const shown = open === null ? null : items[open];

  return (
    <div className="flex flex-col gap-6 py-8">
      {title ? <h2 data-field="title">{title}</h2> : null}
      <ul
        ref={stripRef}
        onPointerDown={stop}
        onWheel={stop}
        onTouchStart={stop}
        onFocus={stop}
        className="grid h-80 grid-flow-col-dense auto-cols-40 grid-rows-2 gap-3 overflow-x-auto md:h-112 md:auto-cols-56"
      >
        {items.map((item, index) => (
          <li key={`${item.url}-${index}`} className={SHAPES[index % SHAPES.length]}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              // TODO(gallery open label): the docs give no wording; used only when the image has no alt.
              aria-label={item.alt ? undefined : `Open image ${index + 1}`}
              className="relative block h-full w-full overflow-hidden rounded-card focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Media
                src={item.url}
                alt={item.alt ?? ""}
                data-field={`items.${index}.url`}
                data-field-kind="image"
                fill
                sizes="(min-width: 768px) 28rem, 20rem"
                className="object-cover transition-transform duration-500 hover:scale-105 motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        onClick={() => dialogRef.current?.close()}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-background p-4 text-foreground backdrop:bg-background/75"
      >
        {shown ? (
          <figure className="flex h-full flex-col gap-3">
            <div className="relative flex-1">
              <Media src={shown.url} alt={shown.alt ?? ""} fill sizes="100vw" className="object-contain" />
            </div>
            {shown.desc ? <figcaption className="text-center text-muted">{shown.desc}</figcaption> : null}
          </figure>
        ) : null}
        <button
          type="button"
          aria-label="Close"
          className="absolute top-4 right-4 rounded-button bg-background/75 px-3 py-1 text-h3 focus-visible:outline-2 focus-visible:outline-accent"
        >
          ✕
        </button>
      </dialog>
    </div>
  );
}
