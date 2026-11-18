import { describe, expect, it } from "vitest";
import {
  MAX_NOTE_CONTENT_BYTES,
  MAX_PUSH_OPERATIONS,
  validatePushBatch,
} from "./operationContract";

const workspaceId = "123e4567-e89b-42d3-a456-426614174000";
const deviceId = "123e4567-e89b-42d3-a456-426614174001";
const noteId = "123e4567-e89b-42d3-a456-426614174002";
const operationId = "123e4567-e89b-42d3-a456-426614174003";
const createdAt = "2026-11-19T00:00:00.000Z";
const context = { workspaceId, deviceId };

function createOperation(overrides: Record<string, unknown> = {}) {
  return {
    operationId,
    schemaVersion: 1,
    workspaceId,
    deviceId,
    entityType: "note",
    entityId: noteId,
    operation: "CREATE",
    baseVersion: null,
    createdAt,
    payload: {
      kind: "CREATE",
      note: { id: noteId, title: "Synthetic note", content: "Synthetic content" },
    },
    ...overrides,
  };
}

function batch(operations: unknown[] = [createOperation()]) {
  return { schemaVersion: 1, workspaceId, operations };
}

describe("Push operation contract validation", () => {
  it("accepts a valid CREATE operation", () => {
    expect(validatePushBatch(batch(), context).ok).toBe(true);
  });

  it("validates all four discriminated operation payloads", () => {
    const create = createOperation();
    const update = createOperation({
      operationId: "123e4567-e89b-42d3-a456-426614174004",
      operation: "UPDATE",
      baseVersion: 1,
      payload: { kind: "UPDATE", changes: { title: "Updated", content: "Text" } },
    });
    const remove = createOperation({
      operationId: "123e4567-e89b-42d3-a456-426614174005",
      operation: "DELETE",
      baseVersion: 2,
      payload: { kind: "DELETE", deletedAt: createdAt },
    });
    const restore = createOperation({
      operationId: "123e4567-e89b-42d3-a456-426614174006",
      operation: "RESTORE",
      baseVersion: 3,
      payload: { kind: "RESTORE" },
    });
    expect(validatePushBatch(batch([create, update, remove, restore]), context).ok).toBe(true);
  });

  it("rejects unknown fields and unsupported schema versions", () => {
    expect(validatePushBatch({ ...batch(), extra: true }, context).ok).toBe(false);
    expect(validatePushBatch(batch([createOperation({ schemaVersion: 2 })]), context).ok).toBe(false);
  });

  it("binds every operation to the authenticated workspace and device", () => {
    expect(validatePushBatch(batch([createOperation({ workspaceId: deviceId })]), context).ok).toBe(false);
    expect(validatePushBatch(batch([createOperation({ deviceId: workspaceId })]), context).ok).toBe(false);
    expect(validatePushBatch({ ...batch(), workspaceId: deviceId }, context).ok).toBe(false);
  });

  it("rejects duplicate operation IDs within a batch", () => {
    const result = validatePushBatch(batch([createOperation(), createOperation()]), context);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.some(error => error.message.includes("unique"))).toBe(true);
  });

  it("enforces the batch operation count", () => {
    expect(validatePushBatch(batch([]), context).ok).toBe(false);
    const tooMany = Array.from({ length: MAX_PUSH_OPERATIONS + 1 }, (_, index) =>
      createOperation({ operationId: `123e4567-e89b-42d3-a456-${String(index).padStart(12, "0")}` }),
    );
    expect(validatePushBatch(batch(tooMany), context).ok).toBe(false);
  });

  it("enforces title code points and UTF-8 content byte limits", () => {
    const tooLongTitle = "😀".repeat(201);
    expect(validatePushBatch(batch([createOperation({
      payload: { kind: "CREATE", note: { id: noteId, title: tooLongTitle, content: "" } },
    })]), context).ok).toBe(false);

    const tooLargeContent = "a".repeat(MAX_NOTE_CONTENT_BYTES + 1);
    expect(validatePushBatch(batch([createOperation({
      payload: { kind: "CREATE", note: { id: noteId, title: "Valid", content: tooLargeContent } },
    })]), context).ok).toBe(false);
  });

  it("requires a positive base version for non-CREATE operations", () => {
    const invalid = createOperation({
      operation: "UPDATE",
      baseVersion: 0,
      payload: { kind: "UPDATE", changes: { content: "x" } },
    });
    expect(validatePushBatch(batch([invalid]), context).ok).toBe(false);
  });

  it("rejects empty UPDATE changes, mismatched kinds and invalid timestamps", () => {
    const emptyUpdate = createOperation({
      operation: "UPDATE",
      baseVersion: 1,
      payload: { kind: "UPDATE", changes: {} },
    });
    const mismatch = createOperation({
      operation: "DELETE",
      baseVersion: 1,
      payload: { kind: "RESTORE" },
    });
    const badTime = createOperation({ createdAt: "2026-11-19" });
    expect(validatePushBatch(batch([emptyUpdate]), context).ok).toBe(false);
    expect(validatePushBatch(batch([mismatch]), context).ok).toBe(false);
    expect(validatePushBatch(batch([badTime]), context).ok).toBe(false);
  });
});
