import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getTracks = vi.fn();
const getOpenRounds = vi.fn();
vi.mock("@/lib/api", () => ({ getTracks, getOpenRounds }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

const { default: SiteNav } = await import("./SiteNav");

async function tabs() {
  render(await SiteNav());
  return screen.getAllByRole("link").slice(1).map((link) => link.textContent);
}

describe("SiteNav", () => {
  beforeEach(() => {
    getTracks.mockResolvedValue([]);
    getOpenRounds.mockResolvedValue([]);
  });

  it("leaves out Tracks and Join when both are empty", async () => {
    expect(await tabs()).toEqual(["Projects"]);
  });

  it("shows each tab once it has something", async () => {
    getTracks.mockResolvedValue([{}]);
    getOpenRounds.mockResolvedValue([{}]);
    expect(await tabs()).toEqual(["Projects", "Tracks", "Join"]);
  });

  it("hides only the tab whose request fails", async () => {
    const error = new Error("down");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    getTracks.mockRejectedValue(error);
    getOpenRounds.mockResolvedValue([{}]);
    expect(await tabs()).toEqual(["Projects", "Join"]);
    expect(log).toHaveBeenCalledWith("SiteNav: tab hidden", error);
  });
});
