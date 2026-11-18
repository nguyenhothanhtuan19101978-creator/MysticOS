import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SharedNotesFeature } from "./SharedNotesFeature";

const repository = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  setDeleted: vi.fn(),
}));

vi.mock("../local/sharedNotesRepository", () => ({
  sharedNotesRepository: repository,
}));

describe("SharedNotesFeature", () => {
  beforeEach(() => {
    repository.list.mockResolvedValue([]);
    repository.create.mockReset();
    repository.update.mockReset();
    repository.setDeleted.mockReset();
  });

  it("opens the full-screen notes dialog from the Temple launcher", async () => {
    render(<SharedNotesFeature />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));

    expect(await screen.findByRole("dialog", { name: "Ghi Chú Chung" })).toBeTruthy();
    expect(screen.getByText("Hub đồng bộ chưa được kết nối.")).toBeTruthy();
  });

  it("closes the overlay with Escape and keeps the launcher available", async () => {
    render(<SharedNotesFeature />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));
    expect(await screen.findByRole("dialog")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Mở Ghi Chú Chung" })).toBeTruthy();
  });
});
