import { describe, expect, it } from "vitest";
import {
  validateRemotePullPage,
  type RemotePullPage,
} from "./sharedNotesInboxRepository";

const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const noteId = "223e4567-e89b-42d3-a456-426614174020";

const page: RemotePullPage = {
  schemaVersion: 1,
  changes: [{
    cursor: "pull-change-cursor-000000000043",
    changeId: "change-43",
    operationId: "operation-43",
    workspaceId,
    entityType: "note",
    entityId: noteId,
    operation: "UPDATE",
    serverVersion: 2,
    changedAt: "2026-11-19T05:20:00.000Z",
    snapshot: {
      id: noteId,
      workspaceId,
      title: "Remote title",
      content: "Remote content",
      version: 2,
      createdAt: "2026-11-19T05:00:00.000Z",
      updatedAt: "2026-11-19T05:20:00.000Z",
      deletedAt: null,
      lastModifiedByDeviceId: deviceId,
    },
  }],
  nextCursor: "pull-change-cursor-000000000043",
  hasMore: false,
  limit: 100,
};
const change = page.changes[0]!;

describe("remote Inbox Pull boundary validation", () => {
  it("accepts a valid complete Pull page", () => {
    expect(validateRemotePullPage(page, workspaceId)).toEqual(page);
  });

  it("rejects a change from another workspace", () => {
    expect(() => validateRemotePullPage({
      ...page,
      changes: [{ ...change, workspaceId: "another-workspace" }],
    }, workspaceId)).toThrow(/workspace/i);
  });

  it("rejects mismatched entity IDs and server versions", () => {
    expect(() => validateRemotePullPage({
      ...page,
      changes: [{ ...change, entityId: "another-note" }],
    }, workspaceId)).toThrow(/consistent|không nhất quán/i);
    expect(() => validateRemotePullPage({
      ...page,
      changes: [{ ...change, serverVersion: 3 }],
    }, workspaceId)).toThrow(/consistent|không nhất quán/i);
  });

  it("treats the page cursor as a separate opaque token and rejects malformed values", () => {
    expect(validateRemotePullPage({
      ...page,
      nextCursor: "independent-page-cursor-000000000043",
    }, workspaceId).nextCursor).toBe("independent-page-cursor-000000000043");
    expect(() => validateRemotePullPage({
      ...page,
      nextCursor: "short",
    }, workspaceId)).toThrow(/metadata/i);
  });

  it("rejects duplicate change IDs and cursors", () => {
    expect(() => validateRemotePullPage({
      ...page,
      changes: [change, change],
    }, workspaceId)).toThrow(/trùng lặp/i);
  });

  it("rejects a DELETE whose snapshot is not a tombstone", () => {
    expect(() => validateRemotePullPage({
      ...page,
      changes: [{ ...change, operation: "DELETE" }],
    }, workspaceId)).toThrow(/tombstone/i);
  });
});
