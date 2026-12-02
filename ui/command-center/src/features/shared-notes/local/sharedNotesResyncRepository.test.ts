import { describe, expect, it } from "vitest";
import {
  validateRemoteNoteSnapshot,
  validateResyncStart,
  type RemoteNoteSnapshot,
  type ResyncStart,
} from "./sharedNotesResyncRepository";

const note: RemoteNoteSnapshot = {
  id: "223e4567-e89b-42d3-a456-426614174020",
  workspaceId: "123e4567-e89b-42d3-a456-426614174010",
  title: "Snapshot note",
  content: "Local notes must remain untouched.",
  version: 3,
  createdAt: "2026-11-19T06:00:00.000Z",
  updatedAt: "2026-11-19T06:01:00.000Z",
  deletedAt: null,
  lastModifiedByDeviceId: "123e4567-e89b-42d3-a456-426614174000",
};
const start: ResyncStart = {
  schemaVersion: 1,
  snapshotId: "snapshot-1",
  snapshotSequence: 12,
  itemCount: 1,
  pageCursor: "cursor-page-1",
  resumePullCursor: "cursor-pull-12",
};

describe("local snapshot resync boundary validation", () => {
  it("accepts a complete remote note snapshot", () => {
    expect(validateRemoteNoteSnapshot(note, note.workspaceId)).toEqual(note);
  });

  it("rejects a snapshot from another workspace", () => {
    expect(() => validateRemoteNoteSnapshot(note, "another-workspace"))
      .toThrow(/workspace/i);
  });

  it("rejects missing fields, invalid version and non-string content", () => {
    expect(() => validateRemoteNoteSnapshot({ ...note, version: 0 }, note.workspaceId))
      .toThrow(/cấu trúc/);
    expect(() => validateRemoteNoteSnapshot({ ...note, content: 42 }, note.workspaceId))
      .toThrow(/cấu trúc/);
    const missingTitle = { ...note } as Partial<typeof note>;
    delete missingTitle.title;
    expect(() => validateRemoteNoteSnapshot(missingTitle, note.workspaceId))
      .toThrow(/cấu trúc/);
  });

  it("normalizes only the declared note fields", () => {
    expect(validateRemoteNoteSnapshot({ ...note, unexpected: "ignored" }, note.workspaceId))
      .toEqual(note);
  });

  it("accepts a valid snapshot start response", () => {
    expect(() => validateResyncStart(start)).not.toThrow();
  });

  it("rejects malformed snapshot metadata and missing cursors", () => {
    expect(() => validateResyncStart({ ...start, itemCount: -1 })).toThrow();
    expect(() => validateResyncStart({ ...start, snapshotSequence: 1.5 })).toThrow();
    expect(() => validateResyncStart({ ...start, pageCursor: "" })).toThrow();
  });
});
