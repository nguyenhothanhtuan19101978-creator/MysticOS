import { createHash, generateKeyPairSync } from "node:crypto";
import {
  existsSync,
  linkSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";

function canonicalJson(value: unknown): string {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean" ||
    typeof value === "number"
  ) {
    return JSON.stringify(value);
  }
  if (Array.isArray(value))
    return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
    return (
      "{" +
      entries
        .map(([key, entry]) => JSON.stringify(key) + ":" + canonicalJson(entry))
        .join(",") +
      "}"
    );
  }
  throw new Error("Unsupported test JSON value");
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

const directories: string[] = [];
const quiescenceHosts: ReturnType<
  typeof openLotteryEvidenceCaptureQuiescenceHost
>[] = [];
const dependencies = new Map<
  string,
  ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost>["dependency"]
>();
function dependencyFor(databasePath: string) {
  const directory = dirname(databasePath);
  let dependency = dependencies.get(directory);
  if (!dependency) {
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(directory, "quiescence.sqlite"),
    });
    quiescenceHosts.push(host);
    dependency = host.dependency;
    dependencies.set(directory, dependency);
  }
  return dependency;
}
function createSink() {
  const directory = mkdtempSync(join(tmpdir(), "mystic-evidence-audit-"));
  directories.push(directory);
  const databasePath = join(directory, "audit.sqlite");
  const dependency = dependencyFor(databasePath);
  return {
    directory,
    dependency,
    sink: new SqliteLotteryEvidenceCaptureAuditSink(databasePath, dependency),
  };
}

const event = {
  idempotencyKey: "capture-audit-001",
  eventType: "lottery.evidence_capture.stored" as const,
  occurredAt: "2026-11-26T03:00:00.000Z",
  requestId: "request-audit-001",
  captureId: "capture-audit-001",
  sourceRecordId:
    "sha256-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  contentHash:
    "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  storageKey:
    "sha256/aa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  manifest: {
    schemaVersion: 1 as const,
    captureId: "capture-audit-001",
    requestId: "request-audit-001",
    sourceId: "source-audit-001",
    sourceRecordId:
      "sha256-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    publisherId: "publisher-audit-001",
    declaredAuthority: "official_issuer" as const,
    requestedUrl: "https://lottery.example.vn/rules.pdf",
    finalUrl: "https://lottery.example.vn/rules.pdf",
    redirectChain: [] as string[],
    capturedAt: "2026-11-26T03:00:00.000Z",
    httpStatus: 200,
    mediaType: "application/pdf",
    contentLengthBytes: 12,
    contentHash:
      "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    captureWorkerVersion: "worker-test-1",
    capturePolicyVersion: "policy-test-1",
    reviewStatus: "pending_review" as const,
  },
};

afterEach(() => {
  for (const host of quiescenceHosts.splice(0).reverse()) host.close();
  dependencies.clear();
  for (const directory of directories.splice(0))
    rmSync(directory, { recursive: true, force: true });
});

describe("SqliteLotteryEvidenceCaptureAuditSink", () => {
  it("rejects pre-existing empty, invalid-header, and incompatible databases without rewriting them", () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-audit-bootstrap-"));
    directories.push(directory);
    const databasePath = join(directory, "audit.sqlite");
    const dependency = dependencyFor(databasePath);
    for (const bytes of [
      Buffer.alloc(0),
      Buffer.from("not a SQLite database"),
    ]) {
      writeFileSync(databasePath, bytes);
      expect(
        () =>
          new SqliteLotteryEvidenceCaptureAuditSink(databasePath, dependency),
      ).toThrow("empty or has an invalid SQLite header");
      expect(readFileSync(databasePath)).toEqual(bytes);
      rmSync(databasePath);
    }
    const incompatible = new DatabaseSync(databasePath);
    incompatible.exec(
      "CREATE TABLE lottery_evidence_capture_audit_events (wrong TEXT)",
    );
    incompatible.close();
    const before = readFileSync(databasePath);
    expect(
      () => new SqliteLotteryEvidenceCaptureAuditSink(databasePath, dependency),
    ).toThrow(/incompatible existing SQLite schema/);
    expect(readFileSync(databasePath)).toEqual(before);
    const verify = new DatabaseSync(databasePath);
    try {
      expect(
        verify
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'lottery_evidence_capture_audit_events'",
          )
          .get(),
      ).toBeTruthy();
      expect(
        verify
          .prepare("PRAGMA table_info(lottery_evidence_capture_audit_events)")
          .all(),
      ).toEqual(
        expect.arrayContaining([expect.objectContaining({ name: "wrong" })]),
      );
    } finally {
      verify.close();
    }
  });
  it("durably appends an event and reads it back", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      expect(await sink.get(event.idempotencyKey)).toEqual(event);
    } finally {
      sink.close();
    }
  });

  it("reuses the compatible capture lease when appending an audit event", async () => {
    const { sink, dependency } = createSink();
    try {
      let parentLeaseId: string | null = null;
      await dependency.coordinator.runOperation(
        "lottery-worker.capture",
        async () => {
          parentLeaseId =
            dependency.coordinator.getCurrentOperationSnapshot()?.leaseId ??
            null;
          await sink.append(event);
          expect(
            dependency.coordinator.getCurrentOperationSnapshot()?.leaseId,
          ).toBe(parentLeaseId);
        },
      );
      expect(parentLeaseId).toBeTypeOf("string");
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
      expect(await sink.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
      });
    } finally {
      sink.close();
    }
  });

  it("treats the same idempotency key and event as an idempotent retry", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      await sink.append({
        ...event,
        manifest: { ...event.manifest, sourceId: "source-audit-001" },
      });
      expect(await sink.get(event.idempotencyKey)).toEqual(event);
      expect(await sink.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
        headSequence: 1,
      });
    } finally {
      sink.close();
    }
  });

  it("rejects reuse of an idempotency key for a different event", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      await expect(
        sink.append({
          ...event,
          requestId: "different-request",
          manifest: { ...event.manifest, requestId: "different-request" },
        }),
      ).rejects.toThrow(
        "Audit idempotency key was reused with a different event",
      );
    } finally {
      sink.close();
    }
  });

  it("rejects an event whose capture identity or content address is inconsistent", async () => {
    const { sink } = createSink();
    try {
      await expect(
        sink.append({ ...event, captureId: "different-capture" }),
      ).rejects.toThrow("identity or content address is inconsistent");
      await expect(
        sink.append({ ...event, storageKey: "sha256/bb/" + "a".repeat(64) }),
      ).rejects.toThrow("identity or content address is inconsistent");
    } finally {
      sink.close();
    }
  });

  it("survives sink close and reopen without losing the event", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();
    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
    );
    try {
      expect(await reopened.get(event.idempotencyKey)).toEqual(event);
    } finally {
      reopened.close();
    }
  });

  it("builds and verifies a chronological hash chain across appended events", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      const secondDigest = "b".repeat(64);
      const secondEvent = {
        ...event,
        idempotencyKey: "capture-audit-002",
        requestId: "request-audit-002",
        captureId: "capture-audit-002",
        sourceRecordId: "sha256-" + secondDigest,
        contentHash: "sha256:" + secondDigest,
        storageKey: "sha256/bb/" + secondDigest,
        occurredAt: "2026-11-26T03:01:00.000Z",
        manifest: {
          ...event.manifest,
          captureId: "capture-audit-002",
          requestId: "request-audit-002",
          sourceRecordId: "sha256-" + secondDigest,
          contentHash: "sha256:" + secondDigest,
          capturedAt: "2026-11-26T03:01:00.000Z",
        },
      };
      await sink.append(secondEvent);
      expect(await sink.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 2,
        headSequence: 2,
        errors: [],
      });
    } finally {
      sink.close();
    }
  });

  it("detects audit payload tampering against the chain", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_no_update");
      database
        .prepare(
          "UPDATE lottery_evidence_capture_audit_events SET event_json = ? WHERE idempotency_key = ?",
        )
        .run(
          JSON.stringify({ ...event, requestId: "tampered" }),
          event.idempotencyKey,
        );
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
    );
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("event_hash_mismatch_at_1");
      expect(verification.errors).toContain("chain_hash_mismatch_at_1");
      const secondDigest = "b".repeat(64);
      await expect(
        reopened.append({
          ...event,
          idempotencyKey: "capture-audit-002",
          captureId: "capture-audit-002",
          requestId: "request-audit-002",
          sourceRecordId: "sha256-" + secondDigest,
          contentHash: "sha256:" + secondDigest,
          storageKey: "sha256/bb/" + secondDigest,
          manifest: {
            ...event.manifest,
            captureId: "capture-audit-002",
            requestId: "request-audit-002",
            sourceRecordId: "sha256-" + secondDigest,
            contentHash: "sha256:" + secondDigest,
          },
        }),
      ).rejects.toThrow("integrity check failed before append");
    } finally {
      reopened.close();
    }
  });

  it("detects invalid JSON in a persisted audit event", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_no_update");
      database
        .prepare(
          "UPDATE lottery_evidence_capture_audit_events SET event_json = ? WHERE idempotency_key = ?",
        )
        .run("{invalid-json", event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
    );
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("event_hash_mismatch_at_1");
      expect(verification.errors).toContain("invalid_event_json_at_1");
      expect(verification.errors).toContain("chain_hash_mismatch_at_1");
    } finally {
      reopened.close();
    }
  });

  it("detects event payload identity mismatches with persisted SQLite metadata", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_no_update");
      database.exec("PRAGMA ignore_check_constraints = ON");
      database
        .prepare(
          "UPDATE lottery_evidence_capture_audit_events SET event_type = ? WHERE idempotency_key = ?",
        )
        .run("lottery.evidence_capture.tampered", event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
    );
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("event_identity_mismatch_at_1");
    } finally {
      reopened.close();
    }
  });

  it("detects missing chain entries and event-to-chain count mismatches", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec(
        "DROP TRIGGER lottery_evidence_capture_audit_chain_no_delete",
      );
      database
        .prepare(
          "DELETE FROM lottery_evidence_capture_audit_chain WHERE idempotency_key = ?",
        )
        .run(event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
    );
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("audit_event_chain_count_mismatch");
    } finally {
      reopened.close();
    }
  });

  it("backfills a legacy audit database once and verifies the migrated chain", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const legacyDatabase = new DatabaseSync(databasePath);
    try {
      legacyDatabase.exec(
        "DROP TRIGGER lottery_evidence_capture_audit_chain_no_update",
      );
      legacyDatabase.exec(
        "DROP TRIGGER lottery_evidence_capture_audit_chain_no_delete",
      );
      legacyDatabase.exec("DROP TABLE lottery_evidence_capture_audit_chain");
    } finally {
      legacyDatabase.close();
    }

    const migrated = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
    );
    try {
      expect(await migrated.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
        headSequence: 1,
        errors: [],
      });
    } finally {
      migrated.close();
    }
  });

  it("signs and verifies an independently retainable Merkle checkpoint", async () => {
    const { sink } = createSink();
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    try {
      await sink.append(event);
      const checkpoint = sink.createCheckpoint(
        privateKey,
        "2026-11-27T10:00:00.000Z",
      );
      expect(checkpoint).toMatchObject({
        schemaVersion: 1,
        algorithm: "sha256-merkle-ed25519-v1",
        sequence: 1,
        headChainHash: expect.stringMatching(/^[a-f0-9]{64}$/),
      });
      expect(sink.verifyCheckpoint(checkpoint, publicKey)).toEqual({
        valid: true,
        signatureValid: true,
        chainValid: true,
        matches: true,
        errors: [],
      });
    } finally {
      sink.close();
    }
  });

  it("detects a fully recomputed SQLite rewrite against an external signed checkpoint", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    await sink.append(event);
    const checkpoint = sink.createCheckpoint(
      privateKey,
      "2026-11-27T10:00:00.000Z",
    );
    sink.close();

    const rewrittenEvent = {
      ...event,
      requestId: "request-rewritten",
      manifest: { ...event.manifest, requestId: "request-rewritten" },
    };
    const rewrittenJson = canonicalJson(rewrittenEvent);
    const rewrittenEventHash = sha256(rewrittenJson);
    const previousChainHash = "0".repeat(64);
    const rewrittenChainHash = sha256(
      canonicalJson({
        domain: "mystic-lottery-evidence-audit-chain",
        algorithmVersion: 1,
        sequence: 1,
        idempotencyKey: event.idempotencyKey,
        eventHash: rewrittenEventHash,
        previousChainHash,
      }),
    );

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_no_update");
      database.exec(
        "DROP TRIGGER lottery_evidence_capture_audit_chain_no_update",
      );
      database
        .prepare(
          "UPDATE lottery_evidence_capture_audit_events SET event_json = ? WHERE idempotency_key = ?",
        )
        .run(rewrittenJson, event.idempotencyKey);
      database
        .prepare(
          "UPDATE lottery_evidence_capture_audit_chain SET event_hash = ?, chain_hash = ? WHERE idempotency_key = ?",
        )
        .run(rewrittenEventHash, rewrittenChainHash, event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
    );
    try {
      expect(await reopened.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
      });
      const verification = reopened.verifyCheckpoint(checkpoint, publicKey);
      expect(verification.valid).toBe(false);
      expect(verification.signatureValid).toBe(true);
      expect(verification.chainValid).toBe(true);
      expect(verification.matches).toBe(false);
      expect(verification.errors).toContain("checkpoint_merkle_root_mismatch");
      expect(verification.errors).toContain("checkpoint_head_hash_mismatch");
    } finally {
      reopened.close();
    }
  });

  it("verifies a historical checkpoint after later audit events are appended", async () => {
    const { sink } = createSink();
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    try {
      await sink.append(event);
      const checkpoint = sink.createCheckpoint(
        privateKey,
        "2026-11-27T10:00:00.000Z",
      );
      const digest = "b".repeat(64);
      await sink.append({
        ...event,
        idempotencyKey: "capture-audit-002",
        requestId: "request-audit-002",
        captureId: "capture-audit-002",
        sourceRecordId: "sha256-" + digest,
        contentHash: "sha256:" + digest,
        storageKey: "sha256/bb/" + digest,
        occurredAt: "2026-11-26T03:01:00.000Z",
        manifest: {
          ...event.manifest,
          captureId: "capture-audit-002",
          requestId: "request-audit-002",
          sourceRecordId: "sha256-" + digest,
          contentHash: "sha256:" + digest,
          capturedAt: "2026-11-26T03:01:00.000Z",
        },
      });
      expect(await sink.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 2,
      });
      expect(sink.verifyCheckpoint(checkpoint, publicKey)).toEqual({
        valid: true,
        signatureValid: true,
        chainValid: true,
        matches: true,
        errors: [],
      });
    } finally {
      sink.close();
    }
  });

  it("atomically queues one signed checkpoint per complete audit batch and preserves it after restart", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-evidence-audit-batch-"),
    );
    directories.push(directory);
    const databasePath = join(directory, "audit.sqlite");
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const options = {
      batchSize: 2,
      privateKey,
      now: () => new Date("2026-11-27T10:00:00.000Z"),
    };
    const configured = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
      options,
    );
    try {
      await configured.append(event);
      expect(await configured.listPendingCheckpointBatches()).toEqual([]);

      const digest = "b".repeat(64);
      const secondEvent = {
        ...event,
        idempotencyKey: "capture-audit-002",
        requestId: "request-audit-002",
        captureId: "capture-audit-002",
        sourceRecordId: "sha256-" + digest,
        contentHash: "sha256:" + digest,
        storageKey: "sha256/bb/" + digest,
        occurredAt: "2026-11-26T03:01:00.000Z",
        manifest: {
          ...event.manifest,
          captureId: "capture-audit-002",
          requestId: "request-audit-002",
          sourceRecordId: "sha256-" + digest,
          contentHash: "sha256:" + digest,
          capturedAt: "2026-11-26T03:01:00.000Z",
        },
      };
      await configured.append(secondEvent);
      const queued = await configured.listPendingCheckpointBatches();
      expect(queued).toHaveLength(1);
      expect(queued[0]).toMatchObject({
        checkpointSequence: 2,
        state: "pending",
        archiveEntryJson: null,
        archiveRecordId: null,
        checkpoint: {
          sequence: 2,
          algorithm: "sha256-merkle-ed25519-v1",
        },
      });
      expect(
        configured.verifyCheckpoint(queued[0].checkpoint, publicKey).valid,
      ).toBe(true);

      // An exact append retry must not enqueue a duplicate checkpoint.
      await configured.append(secondEvent);
      expect(await configured.listPendingCheckpointBatches()).toHaveLength(1);
    } finally {
      configured.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
      options,
    );
    try {
      const recovered = await reopened.listPendingCheckpointBatches();
      expect(recovered).toHaveLength(1);
      expect(recovered[0]).toMatchObject({
        checkpointSequence: 2,
        state: "pending",
        checkpoint: { sequence: 2 },
      });
    } finally {
      reopened.close();
    }
  });

  it("persists the exact prepared archive entry and acknowledges only after full archive verification", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-evidence-audit-outbox-"),
    );
    directories.push(directory);
    const databasePath = join(directory, "audit.sqlite");
    const archivePath = join(directory, "archive.sqlite");
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "test-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const options = {
      batchSize: 2,
      privateKey,
      now: () => new Date("2026-11-27T10:00:00.000Z"),
    };
    const sink = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
      options,
    );
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        dependencyFor(archivePath),
      );
    try {
      await sink.append(event);
      const digest = "b".repeat(64);
      await sink.append({
        ...event,
        idempotencyKey: "capture-audit-002",
        requestId: "request-audit-002",
        captureId: "capture-audit-002",
        sourceRecordId: "sha256-" + digest,
        contentHash: "sha256:" + digest,
        storageKey: "sha256/bb/" + digest,
        occurredAt: "2026-11-26T03:01:00.000Z",
        manifest: {
          ...event.manifest,
          captureId: "capture-audit-002",
          requestId: "request-audit-002",
          sourceRecordId: "sha256-" + digest,
          contentHash: "sha256:" + digest,
          capturedAt: "2026-11-26T03:01:00.000Z",
        },
      });
      const [batch] = await sink.listPendingCheckpointBatches();
      expect(batch.state).toBe("pending");
      const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: "checkpoint-batch-2",
        keyId: "test-key",
        keyVersion: 1,
        archivedAt: "2026-11-27T10:01:00.000Z",
        checkpoint: batch.checkpoint,
      });
      const entry =
        createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
          archiveSequence: 1,
          previousCheckpointDigest: null,
          record,
          privateKey,
        });
      const exactBytes =
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);

      await sink.prepareCheckpointBatch({
        checkpointSequence: batch.checkpointSequence,
        archiveEntryJson: exactBytes,
        archiveRecordId: record.archiveRecordId,
      });
      await expect(
        sink.prepareCheckpointBatch({
          checkpointSequence: batch.checkpointSequence,
          archiveEntryJson: exactBytes + " ",
          archiveRecordId: record.archiveRecordId,
        }),
      ).rejects.toThrow();

      const prepared = (await sink.listPendingCheckpointBatches())[0];
      expect(prepared).toMatchObject({
        state: "prepared",
        archiveEntryJson: exactBytes,
        archiveRecordId: record.archiveRecordId,
      });

      // Publish only the exact bytes already committed to the outbox.
      await provider.append(prepared.archiveEntryJson!);
      const verification =
        await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: provider,
          trustedKeys,
        });
      expect(verification.valid).toBe(true);
      await sink.markCheckpointBatchArchivedVerified({
        checkpointSequence: batch.checkpointSequence,
        archiveRecordId: record.archiveRecordId,
        reader: provider,
        trustedKeys,
      });
      expect((await sink.listPendingCheckpointBatches())[0].state).toBe(
        "archived_verified",
      );
    } finally {
      provider.close();
      sink.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(
      databasePath,
      dependencyFor(databasePath),
      options,
    );
    try {
      expect((await reopened.listPendingCheckpointBatches())[0]).toMatchObject({
        state: "archived_verified",
        archiveRecordId: "checkpoint-batch-2",
      });
    } finally {
      reopened.close();
    }
  });

  it("requires a persistent database path", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-audit-memory-rejection-"),
    );
    directories.push(directory);
    const dependency = dependencyFor(join(directory, "audit.sqlite"));
    expect(
      () => new SqliteLotteryEvidenceCaptureAuditSink(":memory:", dependency),
    ).toThrow("requires a persistent SQLite path");
  });

  it("fails closed before opening the audit database without a canonical dependency", () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-audit-dependency-"));
    directories.push(directory);
    const databasePath = join(directory, "audit.sqlite");
    expect(
      () =>
        new SqliteLotteryEvidenceCaptureAuditSink(
          databasePath,
          undefined as never,
        ),
    ).toThrow(/canonical quiescence coordinator dependency is required/);
    expect(existsSync(databasePath)).toBe(false);

    const dependency = dependencyFor(databasePath);
    const forged = { ...dependency, coordinatorId: "forged-audit-coordinator" };
    expect(
      () => new SqliteLotteryEvidenceCaptureAuditSink(databasePath, forged),
    ).toThrow(/not issued by the canonical host bootstrap/);
    expect(existsSync(databasePath)).toBe(false);
  });

  it("rejects an audit database path that aliases the coordinator database", () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-audit-path-alias-"));
    directories.push(directory);
    const coordinatorPath = join(directory, "quiescence.sqlite");
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: coordinatorPath,
    });
    quiescenceHosts.push(host);
    const hardLinkPath = join(directory, "quiescence-hardlink.sqlite");
    linkSync(coordinatorPath, hardLinkPath);
    for (const databasePath of [coordinatorPath, hardLinkPath]) {
      expect(
        () =>
          new SqliteLotteryEvidenceCaptureAuditSink(
            databasePath,
            host.dependency,
          ),
      ).toThrow(/require distinct database paths/);
    }
  });
});
