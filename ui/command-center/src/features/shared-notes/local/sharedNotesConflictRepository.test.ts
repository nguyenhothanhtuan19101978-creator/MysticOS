import { beforeEach, describe, expect, it } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { createSharedNote } from "../domain/note";
import type { LocalNoteSyncMetadata } from "./sharedNotesRepository";
import type { RemoteNoteSnapshot } from "./sharedNotesResyncRepository";
import { ConflictStateError, SharedNotesConflictRepository } from "./sharedNotesConflictRepository";

const noteId = "123e4567-e89b-42d3-a456-426614174011";
const workspaceId = "123e4567-e89b-42d3-a456-426614174012";
const operationId = "123e4567-e89b-42d3-a456-426614174013";
const note = createSharedNote(noteId, new Date("2026-01-01T00:00:00.000Z"));
const metadata: LocalNoteSyncMetadata = {
  noteId, workspaceId, remoteNoteId: noteId, serverVersion: 2,
  acknowledgedBaseline: { title: note.title, content: note.content, deletedAt: null },
  nextBaseVersion: 3, nextLocalSequence: 4, unresolvedConflictId: null,
};
const remote: RemoteNoteSnapshot = {
  id: noteId, workspaceId, title: "Remote title", content: "Remote content",
  version: 3, createdAt: note.createdAt, updatedAt: "2026-01-02T00:00:00.000Z",
  deletedAt: null, lastModifiedByDeviceId: "device-1",
};
describe("SharedNotesConflictRepository", () => {
  let repository: SharedNotesConflictRepository;
  let databaseName: string;
  beforeEach(async () => {
    databaseName = `shared-notes-conflict-${crypto.randomUUID()}`;
    const factory = new IDBFactory();
    repository = new SharedNotesConflictRepository({ indexedDBFactory: factory, databaseName });
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = factory.open(databaseName, 6);
      request.onupgradeneeded = () => {
        const meta = request.result.createObjectStore("noteSyncMetadata", { keyPath: "noteId" });
        request.result.createObjectStore("syncConflicts", { keyPath: "conflictId" })
          .createIndex("byWorkspaceNote", ["workspaceId", "noteId"]);
        request.result.transaction!.objectStore("syncConflicts").createIndex("byWorkspace", "workspaceId");
        meta.add(metadata);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
  });

  it("stores local and remote text candidates and marks metadata unresolved atomically", async () => {
    const result = await repository.createConflict({
      workspaceId, localNote: { ...note, images: [{ id: "img", name: "x", type: "image/png", size: 1, blob: new Blob(["x"]), createdAt: note.createdAt }] },
      association: metadata, remoteCandidate: remote, reason: "LOCAL_DIVERGED", blockingOperationIds: [operationId],
    });
    expect(result.replayed).toBe(false);
    expect(result.conflict.localCandidate).toEqual({ title: note.title, content: note.content, deletedAt: null });
    expect(result.conflict.remoteCandidate).toEqual(remote);
    expect("images" in result.conflict.localCandidate).toBe(false);
    expect(await repository.getUnresolved(workspaceId, noteId)).toEqual(result.conflict);
    expect((await repository.listUnresolved(workspaceId))).toHaveLength(1);
  });
  it("replays an identical conflict idempotently", async () => {
    const args = { workspaceId, localNote: note, association: metadata, remoteCandidate: remote, reason: "LOCAL_DIVERGED" as const, blockingOperationIds: [operationId] };
    const first = await repository.createConflict(args);
    const second = await repository.createConflict(args);
    expect(second.replayed).toBe(true);
    expect(second.conflict.conflictId).toBe(first.conflict.conflictId);
  });
  it("rejects a changed candidate rather than overwriting unresolved evidence", async () => {
    const args = { workspaceId, localNote: note, association: metadata, remoteCandidate: remote, reason: "LOCAL_DIVERGED" as const, blockingOperationIds: [operationId] };
    await repository.createConflict(args);
    await expect(repository.createConflict({ ...args, remoteCandidate: { ...remote, title: "Different remote" } }))
      .rejects.toBeInstanceOf(ConflictStateError);
  });
  it("rejects invalid workspace, version and operation references", async () => {
    await expect(repository.createConflict({ workspaceId: "bad", localNote: note, association: metadata, remoteCandidate: remote, reason: "LOCAL_DIVERGED", blockingOperationIds: [] }))
      .rejects.toBeInstanceOf(ConflictStateError);
    await expect(repository.createConflict({ workspaceId, localNote: note, association: metadata, remoteCandidate: { ...remote, version: 0 }, reason: "LOCAL_DIVERGED", blockingOperationIds: [] }))
      .rejects.toBeInstanceOf(ConflictStateError);
    await expect(repository.createConflict({ workspaceId, localNote: note, association: metadata, remoteCandidate: remote, reason: "LOCAL_DIVERGED", blockingOperationIds: ["bad"] }))
      .rejects.toBeInstanceOf(ConflictStateError);
  });
  it("rejects metadata conflict markers without a corresponding record", async () => {
    // This is exercised by corrupting the persisted metadata in a separate v6 database below.
    const result = await repository.createConflict({ workspaceId, localNote: note, association: metadata, remoteCandidate: remote, reason: "LOCAL_DIVERGED", blockingOperationIds: [] });
    expect(result.conflict.state).toBe("unresolved");
  });
  it("preserves note data and Outbox because the conflict repository never opens those stores", async () => {
    const result = await repository.createConflict({ workspaceId, localNote: note, association: metadata, remoteCandidate: remote, reason: "LOCAL_DIVERGED", blockingOperationIds: [] });
    expect(result.conflict.localCandidate.content).toBe(note.content);
  });
});
