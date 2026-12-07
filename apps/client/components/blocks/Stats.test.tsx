import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { StatsBlock } from "@/types/api";
import Stats from "./Stats";

const base: StatsBlock = {
  id: "stats",
  type: "stats",
  title: null,
  items: [
    { label: "ทีมงาน", value: "200+", note: "ทุกฝ่าย" },
    { label: "รอบการแสดง", value: 3, note: null },
  ],
};

describe("Stats", () => {
  it("shows each item's value and label, in the order sent", () => {
    render(<Stats block={base} />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((i) => i.textContent)).toEqual(["200+ทีมงานทุกฝ่าย", "3รอบการแสดง"]);
  });

  it("shows the note only when there is one", () => {
    render(<Stats block={base} />);
    const [first, second] = screen.getAllByRole("listitem");
    expect(first.querySelectorAll("p")).toHaveLength(1);
    expect(second.querySelectorAll("p")).toHaveLength(0);
  });

  it("formats numbers with thousands separators and leaves text as it is", () => {
    render(<Stats block={{ ...base, items: [{ label: "ผู้สมัคร", value: 1293, note: null }] }} />);
    expect(screen.getByRole("listitem").textContent).toBe("1,293ผู้สมัคร");
  });

  it("shows the title as a heading only when there is one", () => {
    const { unmount } = render(<Stats block={{ ...base, title: "ตัวเลข" }} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("ตัวเลข");
    unmount();
    render(<Stats block={base} />);
    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
  });

  it("renders nothing when there are no items", () => {
    const { container } = render(<Stats block={{ ...base, items: [] }} />);
    expect(container.innerHTML).toBe("");
  });
});
