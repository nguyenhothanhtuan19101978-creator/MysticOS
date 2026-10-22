import { describe, expect, it } from "vitest";

import type { CouncilWorkCheckpoint } from "../CouncilWorkCheckpointContract";
import { BrowserLocalStorageCouncilWorkCheckpointStore } from "../BrowserLocalStorageCouncilWorkCheckpointStore";

class TestStorage {
  readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

function createCheckpoint(): CouncilWorkCheckpoint {
  const capturedAt = new Date().toISOString();

  return {
    schemaVersion: 1,
    rootWorkId: "COUNCIL-CHECKPOINT-001",
    workId: "COUNCIL-CHECKPOINT-001",
    phase: "CONTINUATION_PENDING",
    request: {
      requester: "COUNCIL",
      workId: "COUNCIL-CHECKPOINT-001",
      objective: "Verify durable Council checkpoints",
      question: "Can a verified result survive a browser restart?",
      checkpoint: "CHECKPOINT-001",
      resource: "http://localhost:5173/evidence/checkpoint.txt",
      realityInspection: null,
    },
    result: {
      kind: "COUNCIL_DAILY_WORK_CHECKPOINT_RESULT",
      checkpoint: "CHECKPOINT-001",
      capturedAt,
      assessment: "OBSERVED",
      severity: "INFO",
      decisionReady: true,
      evidenceAvailable: true,
      authority: {
        state: "AUTHORITATIVE",
        authoritative: true,
        complete: true,
        available: true,
        reasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
      },
      evidenceProvenance: {
        kind: "COUNCIL_WORK_CHECKPOINT_EVIDENCE_PROVENANCE",
        resource: "http://localhost:5173/evidence/checkpoint.txt",
        checkpoint: "CHECKPOINT-001",
        capturedAt,
        authorityReasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
      },
      changes: ["Reality surface was observed."],
      decisions: [],
      risks: [],
      nextWork: [
        {
          id: "CHECKPOINT-001:INSPECT-REALITY",
          title: "Inspect Reality",
          reason: "The next canonical step remains pending.",
          priority: "HIGH",
          evidenceBasis: [
            "resource:http://localhost:5173/evidence/checkpoint.txt",
          ],
          decisionRequired: false,
        },
      ],
    },
    updatedAt: capturedAt,
  };
}

describe("BrowserLocalStorageCouncilWorkCheckpointStore", () => {
  it("preserves a verified result across independent store instances without credentials", async () => {
    const storage = new TestStorage();
    const first = new BrowserLocalStorageCouncilWorkCheckpointStore(
      storage,
      "test:checkpoint",
    );
    const checkpoint = createCheckpoint();

    await first.save(checkpoint);

    const persistedJson = storage.getItem("test:checkpoint");
    expect(persistedJson).not.toBeNull();
    expect(persistedJson).not.toContain("securityContext");
    expect(persistedJson).not.toContain("AUTHENTICATED");

    const second = new BrowserLocalStorageCouncilWorkCheckpointStore(
      storage,
      "test:checkpoint",
    );
    const restored = await second.loadActive();

    expect(restored).toEqual(checkpoint);
    expect(restored?.result?.authority.authoritative).toBe(true);
    expect(restored?.result?.evidenceProvenance.resource).toBe(
      checkpoint.result?.evidenceProvenance.resource,
    );
    expect(restored?.result?.nextWork).toEqual(checkpoint.result?.nextWork);
  });

  it("rejects a checkpoint that attempts to persist SecurityContext", async () => {
    const storage = new TestStorage();
    const store = new BrowserLocalStorageCouncilWorkCheckpointStore(
      storage,
      "test:unsafe-checkpoint",
    );
    const checkpoint = createCheckpoint();
    const unsafe = {
      ...checkpoint,
      request: {
        ...checkpoint.request,
        securityContext: {
          status: "VALID",
          authentication: { status: "AUTHENTICATED" },
          session: { status: "ACTIVE" },
        },
        realityInspection: {
          status: "PASS",
          observations: [{ visibleText: "Do not persist raw UI content" }],
        },
      },
    };

    await expect(
      store.save(unsafe as unknown as CouncilWorkCheckpoint),
    ).rejects.toThrow("COUNCIL_WORK_CHECKPOINT_INVALID_RECORD");
    expect(storage.getItem("test:unsafe-checkpoint")).toBeNull();
  });

  it("rejects a checkpoint whose workId is outside its root work lineage", async () => {
    const storage = new TestStorage();
    const store = new BrowserLocalStorageCouncilWorkCheckpointStore(
      storage,
      "test:invalid-root-checkpoint",
    );
    const checkpoint = createCheckpoint();
    const invalid = {
      ...checkpoint,
      rootWorkId: "UNRELATED-ROOT",
    };

    await expect(store.save(invalid as CouncilWorkCheckpoint)).rejects.toThrow(
      "COUNCIL_WORK_CHECKPOINT_INVALID_RECORD",
    );
    expect(storage.getItem("test:invalid-root-checkpoint")).toBeNull();
  });

  it("rejects a checkpoint that contains a raw Reality Inspection payload", async () => {
    const storage = new TestStorage();
    const store = new BrowserLocalStorageCouncilWorkCheckpointStore(
      storage,
      "test:inspection-checkpoint",
    );
    const checkpoint = createCheckpoint();
    const unsafe = {
      ...checkpoint,
      request: {
        ...checkpoint.request,
        realityInspection: {
          status: "PASS",
          observations: [{ visibleText: "Do not persist raw UI content" }],
        },
      },
    };

    await expect(
      store.save(unsafe as unknown as CouncilWorkCheckpoint),
    ).rejects.toThrow("COUNCIL_WORK_CHECKPOINT_INVALID_RECORD");
    expect(storage.getItem("test:inspection-checkpoint")).toBeNull();
  });

  it("whitelists checkpoint result fields and never serializes unknown evidence payloads", async () => {
    const storage = new TestStorage();
    const store = new BrowserLocalStorageCouncilWorkCheckpointStore(
      storage,
      "test:whitelist-checkpoint",
    );
    const checkpoint = createCheckpoint();
    const extended = {
      ...checkpoint,
      result: {
        ...checkpoint.result!,
        fileEvidenceContent: "RAW_EVIDENCE_MUST_NOT_BE_PERSISTED",
        securityContext: {
          authentication: { status: "AUTHENTICATED" },
        },
      },
    };

    await store.save(extended as unknown as CouncilWorkCheckpoint);

    const persisted = storage.getItem("test:whitelist-checkpoint") ?? "";
    expect(persisted).not.toContain("RAW_EVIDENCE_MUST_NOT_BE_PERSISTED");
    expect(persisted).not.toContain("securityContext");
    expect(persisted).not.toContain("AUTHENTICATED");
  });

  it("rejects a continuation checkpoint without authoritative result provenance", async () => {
    const storage = new TestStorage();
    const store = new BrowserLocalStorageCouncilWorkCheckpointStore(
      storage,
      "test:invalid-checkpoint",
    );
    const checkpoint = createCheckpoint();
    const invalid = {
      ...checkpoint,
      result: {
        ...checkpoint.result!,
        authority: {
          ...checkpoint.result!.authority,
          authoritative: false,
        },
      },
    };

    await expect(store.save(invalid as CouncilWorkCheckpoint)).rejects.toThrow(
      "COUNCIL_WORK_CHECKPOINT_INVALID_RECORD",
    );
  });
});
