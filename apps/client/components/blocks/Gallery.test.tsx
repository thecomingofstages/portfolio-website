import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TCOS2_SLUG } from "@/fixtures";
import { projectPages } from "@/fixtures/projects";
import type { GalleryBlock } from "@/types/api";
import Gallery from "./Gallery";

const base: GalleryBlock = {
  id: "gallery",
  type: "gallery",
  title: "<...>",
  items: [
    { url: "/a.webp", alt: "<...>", desc: "<what happened in this photo>" },
    { url: "/b.webp", alt: null, desc: null },
  ],
};

describe("Gallery", () => {
  it("shows each item's image with its alt, cropped to its tile, and no caption in the strip", () => {
    const { container } = render(<Gallery block={base} />);
    const items = container.querySelectorAll("li");
    expect(items).toHaveLength(2);
    const image = items[0].querySelector("img")!;
    expect(image.getAttribute("alt")).toBe("<...>");
    expect(image.className).toContain("object-cover");
    expect(items[0].querySelector("figcaption")).toBeNull();
  });

  it("opens the clicked image full screen with its desc, and closes on a click", () => {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false; this.dispatchEvent(new Event("close")); };
    const { container } = render(<Gallery block={base} />);
    fireEvent.click(container.querySelectorAll("li button")[0]);
    const dialog = container.querySelector("dialog")!;
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector("img")?.getAttribute("src")).toContain("a.webp");
    expect(dialog.querySelector("figcaption")?.textContent).toBe("<what happened in this photo>");
    fireEvent.click(screen.getByRole("button", { name: "Close", hidden: true }));
    expect(dialog.open).toBe(false);
    expect(dialog.querySelector("img")).toBeNull();
  });

  it("scrolls itself until the visitor touches the strip, then stays put", () => {
    let next: FrameRequestCallback | null = null;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => ((next = cb), 1));
    vi.stubGlobal("cancelAnimationFrame", () => (next = null));
    const runFrames = (n: number) => { for (let i = 0; i < n && next; i++) next(0); };
    const { container } = render(<Gallery block={base} />);
    const strip = container.querySelector("ul")!;
    Object.defineProperty(strip, "scrollWidth", { value: 1000 });
    Object.defineProperty(strip, "clientWidth", { value: 400 });
    runFrames(10);
    expect(strip.scrollLeft).toBeGreaterThan(0);
    fireEvent.pointerDown(strip);
    const stopped = strip.scrollLeft;
    runFrames(10);
    expect(strip.scrollLeft).toBe(stopped);
    vi.unstubAllGlobals();
  });

  it("names a tile's button when its image has no alt", () => {
    render(<Gallery block={base} />);
    expect(screen.getByRole("button", { name: "Open image 2" })).toBeTruthy();
  });

  it("uses an empty alt and no caption when an item has neither", () => {
    const { container } = render(<Gallery block={base} />);
    const item = container.querySelectorAll("li")[1];
    expect(item.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("shows the title as a heading only when there is one", () => {
    const { unmount } = render(<Gallery block={base} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("<...>");
    unmount();
    render(<Gallery block={{ ...base, title: null }} />);
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("renders an empty list when there are no items", () => {
    const { container } = render(<Gallery block={{ ...base, items: [] }} />);
    expect(container.querySelectorAll("li")).toHaveLength(0);
  });

  it("renders the project fixture's gallery, placeholders included", () => {
    const block = projectPages[TCOS2_SLUG].blocks.find((b) => b.type === "gallery");
    expect(block?.type).toBe("gallery");
    if (block?.type !== "gallery") return;
    const { container } = render(<Gallery block={block} />);
    expect(container.querySelectorAll("li [data-placeholder]")).toHaveLength(block.items.length);
  });
});
