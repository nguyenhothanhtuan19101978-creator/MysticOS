import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SharedNotesFeature } from "./SharedNotesFeature";

const repository = vi.hoisted(() => ({
  savedNotes: [] as Array<{
    id: string;
    title: string;
    content: string;
    images: Array<{
      id: string;
      name: string;
      type: "image/png";
      size: number;
      blob: Blob;
      createdAt: string;
    }>;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  }>,
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  addImages: vi.fn(),
  removeImage: vi.fn(),
  setDeleted: vi.fn(),
}));

vi.mock("../local/sharedNotesRepository", () => ({
  sharedNotesRepository: repository,
}));

const conflictRepository = vi.hoisted(() => ({
  listAllUnresolved: vi.fn(),
  resolveConflict: vi.fn(),
}));

vi.mock("../local/sharedNotesConflictRepository", () => ({
  sharedNotesConflictRepository: conflictRepository,
}));

function makeNote(id = "note-1") {
  const timestamp = "2026-11-18T00:00:00.000Z";
  const imageBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  return {
    id,
    title: "Ghi chú kiểm tra",
    content: "Nội dung được lưu",
    images: [{
      id: "image-1",
      name: "kiem-tra.png",
      type: "image/png" as const,
      size: imageBytes.byteLength,
      blob: new Blob([imageBytes], { type: "image/png" }),
      createdAt: timestamp,
    }],
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
  };
}

describe("SharedNotesFeature", () => {
  beforeEach(() => {
    repository.savedNotes = [];
    repository.list.mockReset().mockImplementation(async () => repository.savedNotes);
    repository.create.mockReset();
    repository.update.mockReset();
    repository.addImages.mockReset();
    repository.removeImage.mockReset();
    conflictRepository.listAllUnresolved.mockReset().mockResolvedValue([]);
    conflictRepository.resolveConflict.mockReset();
    repository.setDeleted.mockReset().mockImplementation(async (id: string, deleted: boolean) => {
      repository.savedNotes = repository.savedNotes.map(note =>
        note.id === id ? { ...note, deletedAt: deleted ? "2026-11-18T01:00:00.000Z" : null } : note,
      );
    });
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

  it("restores saved note text and image previews after the feature is reopened", async () => {
    repository.savedNotes = [makeNote()];
    const firstMount = render(<SharedNotesFeature />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));
    expect(await screen.findByDisplayValue("Nội dung được lưu")).toBeTruthy();
    expect(await screen.findByRole("img", { name: "kiem-tra.png" })).toBeTruthy();
    expect(screen.getByText("1 ảnh")).toBeTruthy();

    firstMount.unmount();
    render(<SharedNotesFeature />);
    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));

    expect(await screen.findByDisplayValue("Nội dung được lưu")).toBeTruthy();
    expect(await screen.findByRole("img", { name: "kiem-tra.png" })).toBeTruthy();
    expect(screen.getByText("1 ảnh")).toBeTruthy();
  });

  it("opens the image viewer, zooms, navigates images, and closes back to the note", async () => {
    const note = makeNote();
    const secondImage = {
      ...note.images[0],
      id: "image-2",
      name: "anh-thu-hai.png",
    };
    repository.savedNotes = [{ ...note, images: [...note.images, secondImage] }];
    render(<SharedNotesFeature />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));
    fireEvent.click(await screen.findByRole("button", { name: "Xem ảnh kiem-tra.png" }));

    expect(await screen.findByRole("dialog", { name: "Xem ảnh kiem-tra.png" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Phóng to ảnh" }));
    expect(screen.getByText("125%")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Ảnh tiếp theo" }));
    expect(await screen.findByRole("dialog", { name: "Xem ảnh anh-thu-hai.png" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Đóng xem ảnh" }));
    expect(screen.getByRole("dialog", { name: "Ghi Chú Chung" })).toBeTruthy();
  });

  it("keeps the attachment panel visible for an empty note", async () => {
    repository.savedNotes = [{ ...makeNote(), images: [] }];
    render(<SharedNotesFeature />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));

    expect(await screen.findByText("0 ảnh")).toBeTruthy();
    expect(screen.getByText(/Chưa có ảnh trong ghi chú này/)).toBeTruthy();
  });

  it("restores a soft-deleted note without losing its saved image", async () => {
    repository.savedNotes = [{ ...makeNote(), deletedAt: "2026-11-18T01:00:00.000Z" }];
    render(<SharedNotesFeature />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));
    fireEvent.click(screen.getByRole("button", { name: "Đã xóa" }));

    expect(await screen.findByRole("img", { name: "kiem-tra.png" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Khôi phục" }));

    await waitFor(() => expect(repository.savedNotes[0].deletedAt).toBeNull());
    expect(repository.savedNotes[0].images).toHaveLength(1);
  });

  it("shows both conflict candidates and resolves through an explicit local choice", async () => {
    const note = makeNote();
    repository.savedNotes = [note];
    const conflict = {
      conflictId: "923e4567-e89b-42d3-a456-426614174099",
      schemaVersion: 1 as const,
      workspaceId: "123e4567-e89b-42d3-a456-426614174010",
      noteId: note.id,
      reason: "LOCAL_DIVERGED" as const,
      state: "unresolved" as const,
      detectedAt: "2026-11-19T06:00:00.000Z",
      localSequence: 2,
      acknowledgedServerVersion: 1,
      remoteServerVersion: 2,
      blockingOperationIds: ["823e4567-e89b-42d3-a456-426614174088"],
      localCandidate: { title: "Local draft", content: "Local text", deletedAt: null },
      remoteCandidate: {
        id: note.id, workspaceId: "123e4567-e89b-42d3-a456-426614174010",
        title: "Hub draft", content: "Hub text", version: 2,
        createdAt: note.createdAt, updatedAt: "2026-11-19T06:00:00.000Z", deletedAt: null,
        lastModifiedByDeviceId: "synthetic-device",
      },
      fingerprint: "synthetic-fingerprint",
    };
    conflictRepository.listAllUnresolved.mockResolvedValue([conflict]);
    conflictRepository.resolveConflict.mockImplementation(async () => ({
      conflict: { ...conflict, state: "resolved" },
      note: { ...note, title: "Local draft", content: "Local text" },
      generatedOperations: [],
    }));
    render(<SharedNotesFeature />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Ghi Chú Chung" }));
    fireEvent.click(await screen.findByRole("button", { name: /Local draft.*Hub v2/ }));

    expect(await screen.findByText("Bản trên máy này")).toBeTruthy();
    expect(screen.getByText("Bản trên Hub")).toBeTruthy();
    expect(screen.getByText("Hub text")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Giữ bản trên máy" }));

    await waitFor(() => expect(conflictRepository.resolveConflict).toHaveBeenCalledWith({
      conflictId: conflict.conflictId,
      choice: "KEEP_LOCAL",
    }));
  });
});
