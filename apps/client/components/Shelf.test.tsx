import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Shelf from "./Shelf";
import { NO_YEARBOOK_SLUG, TCOS2_SLUG, noYearbookCard, tcos2Card } from "@/fixtures/shared";
import type { ProjectCard } from "@/types/api";


/** Dated copy of the placeholder card so the year filter has a second year. Name stays `<...>`. */
const olderPlaceholder: ProjectCard = {
  ...noYearbookCard,
  start_date: "2024-05-15T00:00:00.000Z",
};

const mockProjects: ProjectCard[] = [tcos2Card, olderPlaceholder];

function selectedProjectHref() {
  const links = screen.getAllByRole("link");
  const projectLink = links.find((link) => {
    const href = link.getAttribute("href");
    return href?.startsWith("/projects/") && href !== "/projects";
  });
  return projectLink?.getAttribute("href") ?? null;
}

describe("Shelf", () => {
  it("renders an empty shelf without crashing when projects list is empty", () => {
    const { container } = render(<Shelf projects={[]} />);
    expect(screen.getByText("No projects found.")).not.toBeNull();
    expect(container.querySelector("[role='listbox']")).toBeNull();
  });

  it("starts on the oldest project: the API sends newest first and the shelf reverses it", () => {
    render(<Shelf projects={mockProjects} />);
    expect(selectedProjectHref()).toBe(`/projects/${NO_YEARBOOK_SLUG}`);
  });

  it("stays on the oldest project after loading, with no spin-in", () => {
    vi.useFakeTimers();
    try {
      render(<Shelf projects={mockProjects} />);
      // Checked every 50 ms: with two projects, a spin can land back on the first one.
      for (let ms = 0; ms < 2000; ms += 50) {
        act(() => {
          vi.advanceTimersByTime(50);
        });
        expect(selectedProjectHref()).toBe(`/projects/${NO_YEARBOOK_SLUG}`);
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps every card fully opaque, dims side cards with an overlay and hides far ones", () => {
    const many = Array.from({ length: 10 }, (_, i) => ({ ...tcos2Card, slug: `p${i}` }));
    render(<Shelf projects={many} />);
    const cards = screen.getAllByRole("option", { hidden: true });
    for (const card of cards) expect(card.style.opacity).toBe("");
    const dim = (i: number) => cards[i].querySelector<HTMLElement>("[data-dim]")?.style.opacity;
    expect(dim(0)).toBe("0"); // the centre card is not dimmed
    expect(dim(1)).toBe("0.18");
    expect(cards[4].style.visibility).toBe("visible"); // 4 steps away
    expect(cards[5].style.visibility).toBe("hidden"); // 5 steps away
  });

  it("filters projects by year when filter tabs are on", () => {
    render(<Shelf projects={mockProjects} showFilter={true} />);

    const allBtn = screen.getByRole("button", { name: "ALL" });
    // Buddhist-era year, as the dates show it: 2025 is 2568.
    const year2025Btn = screen.getByRole("button", { name: "2568" });
    expect(allBtn).not.toBeNull();
    expect(year2025Btn).not.toBeNull();

    fireEvent.click(year2025Btn);
    expect(selectedProjectHref()).toBe(`/projects/${TCOS2_SLUG}`);

    fireEvent.click(allBtn);
    expect(selectedProjectHref()).toBe(`/projects/${NO_YEARBOOK_SLUG}`);
  });

  it("toggles reverse order on screen without mutating the original array", () => {
    const originalClone = [...mockProjects];
    render(<Shelf projects={mockProjects} showToggle={true} />);

    const toggleBtn = screen.getByRole("button", { name: /Oldest first/i });
    expect(toggleBtn).not.toBeNull();

    fireEvent.click(toggleBtn);

    expect(selectedProjectHref()).toBe(`/projects/${TCOS2_SLUG}`);

    expect(mockProjects[0].slug).toBe(originalClone[0].slug);
    expect(mockProjects[1].slug).toBe(originalClone[1].slug);
  });

  it("navigates selection with left and right buttons and keyboard arrows", () => {
    render(<Shelf projects={mockProjects} />);

    const nextBtn = screen.getByRole("button", { name: "Next project" });
    const prevBtn = screen.getByRole("button", { name: "Previous project" });

    fireEvent.click(nextBtn);
    expect(selectedProjectHref()).toBe(`/projects/${TCOS2_SLUG}`);

    fireEvent.click(prevBtn);
    expect(selectedProjectHref()).toBe(`/projects/${NO_YEARBOOK_SLUG}`);

    const listbox = screen.getByRole("listbox");
    fireEvent.keyDown(listbox, { key: "ArrowRight" });
    expect(selectedProjectHref()).toBe(`/projects/${TCOS2_SLUG}`);

    fireEvent.keyDown(listbox, { key: "ArrowLeft" });
    expect(selectedProjectHref()).toBe(`/projects/${NO_YEARBOOK_SLUG}`);
  });

  it("opens the selected project from the centre card, the stage or Enter; a side card only rotates", () => {
    render(<Shelf projects={mockProjects} />);
    const opened: string[] = [];
    // The stage follows the project link; record where each followed click goes.
    const record = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (a) { e.preventDefault(); opened.push(a.getAttribute("href")!); }
    };
    document.addEventListener("click", record);
    try {
      const listbox = screen.getByRole("listbox");
      const [centre, side] = screen.getAllByRole("option");

      fireEvent.click(side);
      expect(opened).toEqual([]);
      expect(selectedProjectHref()).toBe(`/projects/${TCOS2_SLUG}`);

      fireEvent.click(side);
      expect(opened).toEqual([`/projects/${TCOS2_SLUG}`]);
      fireEvent.click(centre);
      expect(selectedProjectHref()).toBe(`/projects/${NO_YEARBOOK_SLUG}`);
      fireEvent.click(listbox);
      fireEvent.keyDown(listbox, { key: "Enter" });
      expect(opened.slice(1)).toEqual([`/projects/${NO_YEARBOOK_SLUG}`, `/projects/${NO_YEARBOOK_SLUG}`]);
      const open = vi.spyOn(window, "open").mockReturnValue(null);
      fireEvent.click(listbox, { ctrlKey: true });
      expect(open).toHaveBeenCalledWith(expect.stringContaining(`/projects/${NO_YEARBOOK_SLUG}`), "_blank", "noopener");
      expect(opened).toHaveLength(3);
      open.mockRestore();
    } finally {
      document.removeEventListener("click", record);
    }
  });

  it("shows See all link when showSeeAll is on", () => {
    render(<Shelf projects={mockProjects} showSeeAll={true} />);
    const seeAllLink = screen.getByRole("link", { name: "See all →" });
    expect(seeAllLink).not.toBeNull();
    expect(seeAllLink.getAttribute("href")).toBe("/projects");
  });

  it("shows the selected project's summary, and none when it has no summary", () => {
    render(<Shelf projects={[{ ...tcos2Card, summary: null }, { ...olderPlaceholder, summary: "<summary>" }]} />);
    expect(screen.getByText("<summary>")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(screen.queryByText("<summary>")).toBeNull();
  });

  it("backs the stage with the selected project's photo (pics[0]), not its cover; the cover when there are no pics", () => {
    const projects = [
      { ...tcos2Card, cover: "https://example.test/poster-new.jpg", pics: ["https://example.test/photo-new.jpg"] },
      { ...olderPlaceholder, cover: "https://example.test/poster-old.jpg", pics: [] },
    ];
    const { container } = render(<Shelf projects={projects} />);
    const backdrop = () => container.querySelector("img[alt='']")?.getAttribute("src") ?? "";

    // Oldest first: the project without pics is selected, so its cover backs the stage.
    expect(backdrop()).toContain("poster-old.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(selectedProjectHref()).toBe(`/projects/${TCOS2_SLUG}`);
    expect(backdrop()).toContain("photo-new.jpg");
    expect(backdrop()).not.toContain("poster-new.jpg");
  });

  it("shows a placeholder, not a broken image, without a cover", () => {
    const { container } = render(<Shelf projects={[tcos2Card]} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[data-placeholder]")).not.toBeNull();
  });
});
