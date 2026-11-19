import { describe, expect, it } from "vitest";
import { createSharedNote } from "../domain/note";
import type { LocalNoteSyncMetadata, LocalOutboxRecord } from "./sharedNotesRepository";
import type { RemoteNoteSnapshot } from "./sharedNotesResyncRepository";
import { planNoteReconciliation, type AcknowledgedNoteBaseline, type ReconciliationInput } from "./sharedNotesReconciliationPlanner";

const noteId = "123e4567-e89b-42d3-a456-426614174001";
const workspaceId = "123e4567-e89b-42d3-a456-426614174002";
const local = createSharedNote(noteId, new Date("2026-01-01T00:00:00.000Z"));
const baseline: AcknowledgedNoteBaseline = {
  serverVersion: 2, title: local.title, content: local.content, deletedAt: null,
};
const association: LocalNoteSyncMetadata = {
  noteId, workspaceId, remoteNoteId: noteId, serverVersion: 2,
  acknowledgedBaseline: { title: local.title, content: local.content, deletedAt: null },
  unresolvedConflictId: null,
  nextBaseVersion: 3, nextLocalSequence: 4,
};
const remote: RemoteNoteSnapshot = {
  id: noteId, workspaceId, title: "Remote title", content: "Remote body", version: 3,
  createdAt: local.createdAt, updatedAt: "2026-01-02T00:00:00.000Z",
  deletedAt: null, lastModifiedByDeviceId: "device-1",
};
const pending: LocalOutboxRecord = {
  operationId: "operation-1", schemaVersion: 1, workspaceId, entityType: "note",
  entityId: noteId, operation: "UPDATE", baseVersion: 2,
  createdAt: "2026-01-02T00:00:00.000Z", localSequence: 3,
  payload: { kind: "UPDATE", changes: { title: "Local pending" } }, state: "pending",
};
function input(overrides: Partial<ReconciliationInput> = {}): ReconciliationInput {
  return {
    localNote: local, association, acknowledgedBaseline: baseline,
    outbox: [], remoteNote: remote, unresolvedConflict: false, completedSnapshot: true,
    ...overrides,
  };
}

describe("planNoteReconciliation", () => {
  it("keeps unassociated local notes local-only", () => {
    expect(planNoteReconciliation(input({ association: null, remoteNote: null }))).toEqual({ kind: "LOCAL_ONLY" });
  });
  it("does not bind an unassociated local note to a remote projection", () => {
    expect(planNoteReconciliation(input({ association: null }))).toEqual({ kind: "REMOTE_UNBOUND" });
  });
  it("fast-forwards only a clean local note when remote version advances", () => {
    expect(planNoteReconciliation(input())).toEqual({ kind: "FAST_FORWARD", remote });
  });
  it("does not fast-forward while any Outbox operation is pending", () => {
    expect(planNoteReconciliation(input({ outbox: [pending] }))).toEqual({
      kind: "LOCAL_PENDING", pendingOperationIds: ["operation-1"],
    });
  });
  it("requires explicit conflict resolution for locally diverged text", () => {
    const changed = { ...local, title: "Local edit" };
    expect(planNoteReconciliation(input({ localNote: changed }))).toEqual({
      kind: "CONFLICT_REQUIRED", reason: "LOCAL_DIVERGED",
    });
  });
  it("preserves unresolved conflicts", () => {
    expect(planNoteReconciliation(input({ unresolvedConflict: true }))).toEqual({
      kind: "CONFLICT_REQUIRED", reason: "UNRESOLVED_CONFLICT",
    });
  });
  it("rejects a missing acknowledged baseline", () => {
    expect(planNoteReconciliation(input({ acknowledgedBaseline: null }))).toEqual({
      kind: "CONFLICT_REQUIRED", reason: "MISSING_BASELINE",
    });
  });
  it("rejects remote version regression", () => {
    expect(planNoteReconciliation(input({ remoteNote: { ...remote, version: 1 } }))).toEqual({
      kind: "CONFLICT_REQUIRED", reason: "REMOTE_VERSION_REGRESSION",
    });
  });
  it("rejects equal-version divergent remote content", () => {
    expect(planNoteReconciliation(input({ remoteNote: { ...remote, version: 2 } }))).toEqual({
      kind: "CONFLICT_REQUIRED", reason: "EQUAL_VERSION_MISMATCH",
    });
  });
  it("returns no-change for matching acknowledged version and text", () => {
    const matchingRemote = { ...remote, title: baseline.title, content: baseline.content, version: 2 };
    expect(planNoteReconciliation(input({ remoteNote: matchingRemote }))).toEqual({ kind: "NO_CHANGE" });
  });
  it("surfaces a clean remote tombstone without deleting the local note", () => {
    const tombstone = { ...remote, version: 3, deletedAt: "2026-01-02T00:00:00.000Z" };
    expect(planNoteReconciliation(input({ remoteNote: tombstone }))).toEqual({
      kind: "REMOTE_TOMBSTONE", remote: tombstone,
    });
  });
  it("requires conflict resolution when local edits meet a remote tombstone", () => {
    const tombstone = { ...remote, version: 3, deletedAt: "2026-01-02T00:00:00.000Z" };
    expect(planNoteReconciliation(input({ localNote: { ...local, content: "Local edit" }, remoteNote: tombstone }))).toEqual({
      kind: "CONFLICT_REQUIRED", reason: "REMOTE_TOMBSTONE_WITH_LOCAL_CHANGES",
    });
  });
  it("does not delete an associated note missing from an incomplete snapshot", () => {
    expect(planNoteReconciliation(input({ remoteNote: null, completedSnapshot: false }))).toEqual({
      kind: "LOCAL_PENDING", pendingOperationIds: [],
    });
  });
  it("surfaces absence only after a completed snapshot", () => {
    expect(planNoteReconciliation(input({ remoteNote: null, completedSnapshot: true }))).toEqual({
      kind: "REMOTE_MISSING",
    });
  });
  it("rejects cross-workspace remote projections", () => {
    expect(planNoteReconciliation(input({ remoteNote: { ...remote, workspaceId: "other" } }))).toEqual({
      kind: "CONFLICT_REQUIRED", reason: "ASSOCIATION_MISMATCH",
    });
  });
});
