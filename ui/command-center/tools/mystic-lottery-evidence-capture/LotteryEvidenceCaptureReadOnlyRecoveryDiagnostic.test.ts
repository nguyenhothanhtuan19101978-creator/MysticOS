import { createHash, generateKeyPairSync } from "node:crypto";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { DatabaseSync } from "node:sqlite";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic,
  serializeLotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport,
} from "./LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.js";
import type {
  LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import type { LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import { createLotteryEvidenceCaptureRecoverySnapshot } from "./LotteryEvidenceCaptureRecoverySnapshot.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import type { LotteryEvidenceCaptureQuiescenceFreezeCapability } from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";

const roots: string[] = [];
const freezeHosts: Array<{ close(): void }> = [];

function makeRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "xosomb-readonly-diagnostic-test-"));
  roots.push(root);
  return root;
}

async function createDiagnosticFreeze(_root: string) {
  const coordinatorRoot = mkdtempSync(
    join(tmpdir(), "xosomb-diagnostic-coordinator-test-"),
  );
  roots.push(coordinatorRoot);
  const host = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(coordinatorRoot, "diagnostic-quiescence.sqlite"),
  });
  freezeHosts.push(host);
  const attempt = host.dependency.coordinator.beginFreeze();
  const result = await host.dependency.coordinator.waitForDrain(attempt, 1000, 1);
  if (result.disposition !== "frozen") {
    throw new Error("test coordinator did not reach FROZEN");
  }
  return { dependency: host.dependency, freezeCapability: result.capability };
}

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function createActivationDb(path: string, withPointer: boolean): void {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE lottery_evidence_capture_recovery_live_pointer (
      singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
      generation INTEGER NOT NULL CHECK (generation >= 1),
      activation_id TEXT NOT NULL,
      payload_digest TEXT NOT NULL,
      audit_store_id TEXT NOT NULL,
      archive_store_id TEXT NOT NULL
    )
  `);
  if (withPointer) {
    db.prepare(
      "INSERT INTO lottery_evidence_capture_recovery_live_pointer " +
        "(singleton_id, generation, activation_id, payload_digest, audit_store_id, archive_store_id) " +
        "VALUES (1, 1, ?, ?, ?, ?)",
    ).run("activation-001", "a".repeat(64), "audit-001", "archive-001");
  }
  db.close();
}

function createRegistryDb(path: string): void {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE lottery_evidence_capture_recovery_target_pair_registry (
      pair_identity TEXT PRIMARY KEY NOT NULL,
      audit_store_id TEXT NOT NULL UNIQUE,
      archive_store_id TEXT NOT NULL UNIQUE,
      directory_name TEXT NOT NULL UNIQUE,
      snapshot_created_at TEXT NOT NULL,
      payload_digest TEXT NOT NULL,
      registered_at TEXT NOT NULL
    )
  `);
  db.close();
}

const fixtureCreatedAt = "2026-12-05T00:00:00.000Z";

function populateVerifiedDiagnosticFixtureWithArchivedAuditEvent(
  fixture: ReturnType<typeof createVerifiedDiagnosticFixture>,
) {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const idempotencyKey = "capture-semantic-1";
  const eventJson = JSON.stringify({ idempotencyKey });
  const eventHash = createHash("sha256")
    .update(eventJson, "utf8")
    .digest("hex");
  const previousChainHash = "0".repeat(64);
  const chainPayload = JSON.stringify({
    algorithmVersion: 1,
    domain: "mystic-lottery-evidence-audit-chain",
    eventHash,
    idempotencyKey,
    previousChainHash,
    sequence: 1,
  });
  const chainHash = createHash("sha256")
    .update(chainPayload, "utf8")
    .digest("hex");
  const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    [
      {
        sequence: 1,
        idempotency_key: idempotencyKey,
        event_hash: eventHash,
        previous_chain_hash: previousChainHash,
        chain_hash: chainHash,
        algorithm_version: 1,
      },
    ],
    privateKey,
    fixtureCreatedAt,
  );
  const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "synthetic-diagnostic-archive-1",
    keyId: "synthetic-diagnostic-archive",
    keyVersion: 1,
    archivedAt: fixtureCreatedAt,
    checkpoint,
  });
  const entry = createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
    archiveSequence: 1,
    previousCheckpointDigest: null,
    record,
    privateKey,
  });
  const entryJson =
    serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);

  const auditPath = join(fixture.candidateDirectory, "audit.sqlite");
  const audit = new DatabaseSync(auditPath);
  audit
    .prepare(
      "INSERT INTO lottery_evidence_capture_audit_events (idempotency_key, event_type, event_json, appended_at) VALUES (?, ?, ?, ?)",
    )
    .run(idempotencyKey, "capture", eventJson, fixtureCreatedAt);
  audit
    .prepare(
      "INSERT INTO lottery_evidence_capture_audit_chain (sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(1, idempotencyKey, eventHash, previousChainHash, chainHash, 1);
  audit
    .prepare(
      "INSERT INTO lottery_evidence_capture_audit_checkpoint_outbox (checkpoint_sequence, checkpoint_json, state, archive_entry_json, archive_record_id, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(
      1,
      JSON.stringify(checkpoint, Object.keys(checkpoint).sort()),
      "archived_verified",
      entryJson,
      record.archiveRecordId,
      fixtureCreatedAt,
    );
  audit.close();

  const archive = new DatabaseSync(
    join(fixture.candidateDirectory, "archive.sqlite"),
  );
  archive
    .prepare(
      "INSERT INTO lottery_evidence_capture_checkpoint_archive (archive_sequence, archive_record_id, canonical_entry) VALUES (?, ?, ?)",
    )
    .run(1, record.archiveRecordId, entryJson);
  archive.close();

  return {
    archiveTrustedKeys: {
      async resolve(keyId: string, keyVersion: number) {
        return keyId === "synthetic-diagnostic-archive" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null;
      },
    },
  };
}

function createVerifiedDiagnosticFixture(root: string) {
  const targetRoot = join(root, "targets");
  const candidateDirectory = join(targetRoot, "recovery-candidate-001");
  mkdirSync(candidateDirectory, { recursive: true });
  const activationPath = join(root, "activation.sqlite");
  const registryPath = join(targetRoot, "recovery-target-pair-registry.sqlite");
  const auditPath = join(candidateDirectory, "audit.sqlite");
  const archivePath = join(candidateDirectory, "archive.sqlite");
  const snapshot = createLotteryEvidenceCaptureRecoverySnapshot({
    schemaVersion: 1,
    createdAt: fixtureCreatedAt,
    auditEvents: [],
    auditChain: [],
    checkpointOutbox: [],
    archiveEntries: [],
  });
  const pair = {
    pairIdentity: "pair-001",
    auditStoreId: "audit-001",
    archiveStoreId: "archive-001",
    directoryName: "recovery-candidate-001",
  };

  const activation = new DatabaseSync(activationPath);
  activation.exec(`
    CREATE TABLE lottery_evidence_capture_recovery_live_pointer (
      singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
      generation INTEGER NOT NULL CHECK (generation >= 1),
      activation_id TEXT NOT NULL,
      payload_digest TEXT NOT NULL,
      audit_store_id TEXT NOT NULL,
      archive_store_id TEXT NOT NULL
    )
  `);
  activation
    .prepare(
      "INSERT INTO lottery_evidence_capture_recovery_live_pointer " +
        "(singleton_id, generation, activation_id, payload_digest, audit_store_id, archive_store_id) " +
        "VALUES (1, 1, ?, ?, ?, ?)",
    )
    .run(
      "activation-001",
      snapshot.payloadDigest,
      pair.auditStoreId,
      pair.archiveStoreId,
    );
  activation.close();

  const registry = new DatabaseSync(registryPath);
  registry.exec(`
    CREATE TABLE lottery_evidence_capture_recovery_target_pair_registry (
      pair_identity TEXT PRIMARY KEY NOT NULL,
      audit_store_id TEXT NOT NULL UNIQUE,
      archive_store_id TEXT NOT NULL UNIQUE,
      directory_name TEXT NOT NULL UNIQUE,
      snapshot_created_at TEXT NOT NULL,
      payload_digest TEXT NOT NULL,
      registered_at TEXT NOT NULL
    )
  `);
  registry
    .prepare(
      "INSERT INTO lottery_evidence_capture_recovery_target_pair_registry " +
        "(pair_identity, audit_store_id, archive_store_id, directory_name, snapshot_created_at, payload_digest, registered_at) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      pair.pairIdentity,
      pair.auditStoreId,
      pair.archiveStoreId,
      pair.directoryName,
      fixtureCreatedAt,
      snapshot.payloadDigest,
      fixtureCreatedAt,
    );
  registry.close();

  const audit = new DatabaseSync(auditPath);
  audit.exec(`
    CREATE TABLE lottery_evidence_capture_audit_events (
      idempotency_key TEXT PRIMARY KEY NOT NULL,
      event_type TEXT NOT NULL,
      event_json TEXT NOT NULL,
      appended_at TEXT NOT NULL
    );
    CREATE TABLE lottery_evidence_capture_audit_chain (
      sequence INTEGER PRIMARY KEY NOT NULL,
      idempotency_key TEXT NOT NULL,
      event_hash TEXT NOT NULL,
      previous_chain_hash TEXT NOT NULL,
      chain_hash TEXT NOT NULL,
      algorithm_version INTEGER NOT NULL
    );
    CREATE TABLE lottery_evidence_capture_audit_checkpoint_outbox (
      checkpoint_sequence INTEGER PRIMARY KEY NOT NULL,
      checkpoint_json TEXT NOT NULL,
      state TEXT NOT NULL,
      archive_entry_json TEXT,
      archive_record_id TEXT,
      created_at TEXT NOT NULL
    );
  `);
  audit.close();

  const archive = new DatabaseSync(archivePath);
  archive.exec(`
    CREATE TABLE lottery_evidence_capture_checkpoint_archive (
      archive_sequence INTEGER PRIMARY KEY NOT NULL,
      archive_record_id TEXT NOT NULL,
      canonical_entry TEXT NOT NULL
    )
  `);
  archive.close();

  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const unsignedAnchor: LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement =
    {
      schemaVersion: 1,
      domain: "mystic-lottery-independent-recovery-anchor-v1",
      anchorSequence: 1,
      previousAnchorDigest: null,
      auditEventSequence: 0,
      auditHeadHash: "0".repeat(64),
      archiveSequence: 0,
      archiveHeadCheckpointDigest: null,
      checkpointSequence: 0,
      checkpointDigest: null,
      issuedAt: fixtureCreatedAt,
      keyId: "synthetic-anchor",
      keyVersion: 1,
    };
  const signedAnchor =
    createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: unsignedAnchor,
      privateKey,
    });
  return {
    activationPath,
    targetRoot,
    candidateDirectory,
    signedAnchor,
    anchorTrustedKeys: {
      async resolve(keyId: string, keyVersion: number) {
        return keyId === "synthetic-anchor" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null;
      },
    },
  };
}

const anchor =
  {} as unknown as LotteryEvidenceCaptureIndependentRecoveryAnchorStatement;
const anchorTrustedKeys =
  {} as unknown as LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
const archiveTrustedKeys =
  {} as unknown as LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;

afterEach(() => {
  for (const host of freezeHosts.splice(0)) host.close();
  for (const root of roots.splice(0))
    rmSync(root, { recursive: true, force: true });
});

describe("LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic", () => {
  it("verifies a valid empty recovery pair using temporary copies and leaves every source byte unchanged", async () => {
    const root = makeRoot();
    const fixture = createVerifiedDiagnosticFixture(root);
    // A SHM sidecar is fingerprinted and hashed as source evidence, but is not
    // copied beside the temporary database. SQLite may build its own temp SHM.
    const activationShmPath = fixture.activationPath + "-shm";
    writeFileSync(activationShmPath, "synthetic-source-shm-sidecar");
    const sourcePaths = [
      fixture.activationPath,
      fixture.activationPath + "-shm",
      join(fixture.targetRoot, "recovery-target-pair-registry.sqlite"),
      join(fixture.targetRoot, "recovery-candidate-001", "audit.sqlite"),
      join(fixture.targetRoot, "recovery-candidate-001", "archive.sqlite"),
    ];
    const before = sourcePaths.map((path) => sha256(path));
    const targetEntriesBefore = readdirSync(fixture.targetRoot).sort();

    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
      {
        ...(await createDiagnosticFreeze(root)),
        activationDatabasePath: fixture.activationPath,
        targetRootDirectory: fixture.targetRoot,
        anchor: fixture.signedAnchor,
        anchorTrustedKeys: fixture.anchorTrustedKeys,
        archiveTrustedKeys: {
          async resolve() {
            return null;
          },
        },
      },
    );

    expect(report.status).toBe("verified");
    expect(report.errors).toEqual([]);
    expect(report.readOnly).toBe(true);
    expect(report.pointer).toMatchObject({
      generation: 1,
      activationId: "activation-001",
      payloadDigest: expect.stringMatching(/^[a-f0-9]{64}$/),
      auditStoreId: "audit-001",
      archiveStoreId: "archive-001",
    });
    expect(report.registry).toMatchObject({
      pairIdentity: "pair-001",
      directoryName: "recovery-candidate-001",
    });
    expect(report.snapshot).toMatchObject({
      valid: true,
      seedDigestMatchesPointer: true,
      auditEventCount: 0,
      archiveEntryCount: 0,
      errors: [],
    });
    expect(report.sqlite?.integrity).toEqual({
      activation: "ok",
      registry: "ok",
      audit: "ok",
      archive: "ok",
    });
    expect(report.sqlite?.sourceFiles).toContainEqual({
      role: "activation",
      component: "shm",
      sha256: sha256(activationShmPath),
      sizeBytes: Buffer.byteLength("synthetic-source-shm-sidecar"),
    });
    expect(sourcePaths.map((path) => sha256(path))).toEqual(before);
    expect(readdirSync(fixture.targetRoot).sort()).toEqual(targetEntriesBefore);
  });

  it("verifies a populated audit and signed archive tail while preserving the immutable seed identity", async () => {
    const root = makeRoot();
    const fixture = createVerifiedDiagnosticFixture(root);
    const populated =
      populateVerifiedDiagnosticFixtureWithArchivedAuditEvent(fixture);
    const sourcePaths = [
      fixture.activationPath,
      join(fixture.targetRoot, "recovery-target-pair-registry.sqlite"),
      join(fixture.candidateDirectory, "audit.sqlite"),
      join(fixture.candidateDirectory, "archive.sqlite"),
    ];
    const before = sourcePaths.map((path) => sha256(path));
    const targetEntriesBefore = readdirSync(fixture.targetRoot).sort();

    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
      {
        ...(await createDiagnosticFreeze(root)),
        activationDatabasePath: fixture.activationPath,
        targetRootDirectory: fixture.targetRoot,
        anchor: fixture.signedAnchor,
        anchorTrustedKeys: fixture.anchorTrustedKeys,
        archiveTrustedKeys: populated.archiveTrustedKeys,
      },
    );

    expect(report.status).toBe("verified");
    expect(report.errors).toEqual([]);
    expect(report.snapshot).toMatchObject({
      valid: true,
      seedDigestMatchesPointer: true,
      auditEventCount: 1,
      archiveEntryCount: 1,
      errors: [],
    });
    expect(report.snapshot?.currentPayloadDigest).not.toBe(
      report.snapshot?.seedPayloadDigest,
    );
    expect(sourcePaths.map((path) => sha256(path))).toEqual(before);
    expect(readdirSync(fixture.targetRoot).sort()).toEqual(targetEntriesBefore);
  });

  it("fails closed when a source database changes during cryptographic verification after the copy manifest check", async () => {
    const root = makeRoot();
    const fixture = createVerifiedDiagnosticFixture(root);
    let mutated = false;
    const auditPath = join(fixture.candidateDirectory, "audit.sqlite");
    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
      {
        ...(await createDiagnosticFreeze(root)),
        activationDatabasePath: fixture.activationPath,
        targetRootDirectory: fixture.targetRoot,
        anchor: fixture.signedAnchor,
        anchorTrustedKeys: {
          async resolve(keyId: string, keyVersion: number) {
            if (!mutated) {
              mutated = true;
              const source = new DatabaseSync(auditPath);
              source
                .prepare(
                  "INSERT INTO lottery_evidence_capture_audit_events (idempotency_key, event_type, event_json, appended_at) VALUES (?, ?, ?, ?)",
                )
                .run(
                  "concurrent-source-mutation",
                  "capture",
                  "{}",
                  fixtureCreatedAt,
                );
              source.close();
            }
            return fixture.anchorTrustedKeys.resolve(keyId, keyVersion);
          },
        },
        archiveTrustedKeys: {
          async resolve() {
            return null;
          },
        },
      },
    );

    expect(mutated).toBe(true);
    expect(report.status).toBe("recovery-required");
    expect(report.errors).toContain(
      "diagnostic_source_changed_after_copy:audit.sqlite",
    );
    expect(report.snapshot).toBeNull();
  });

  it("fails closed when the registered candidate directory is replaced by a symlink or junction", async () => {
    const root = makeRoot();
    const fixture = createVerifiedDiagnosticFixture(root);
    const outsideCandidate = join(root, "outside-candidate");
    const auditPath = join(outsideCandidate, "audit.sqlite");
    const archivePath = join(outsideCandidate, "archive.sqlite");
    renameSync(fixture.candidateDirectory, outsideCandidate);
    symlinkSync(
      outsideCandidate,
      fixture.candidateDirectory,
      process.platform === "win32" ? "junction" : "dir",
    );
    const beforeAudit = sha256(auditPath);
    const beforeArchive = sha256(archivePath);
    const beforeTargetEntries = readdirSync(fixture.targetRoot).sort();

    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
      {
        ...(await createDiagnosticFreeze(root)),
        activationDatabasePath: fixture.activationPath,
        targetRootDirectory: fixture.targetRoot,
        anchor: fixture.signedAnchor,
        anchorTrustedKeys: fixture.anchorTrustedKeys,
        archiveTrustedKeys: {
          async resolve() {
            return null;
          },
        },
      },
    );

    expect(report.status).toBe("recovery-required");
    expect(report.errors).toContain(
      "diagnostic_candidate_directory_missing_redirected_or_escaped",
    );
    expect(sha256(auditPath)).toBe(beforeAudit);
    expect(sha256(archivePath)).toBe(beforeArchive);
    expect(readdirSync(fixture.targetRoot).sort()).toEqual(beforeTargetEntries);
  });

  it("refuses to inspect state without a coordinator-issued freeze capability", async () => {
    const root = makeRoot();
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(root, "diagnostic-quiescence.sqlite"),
    });
    freezeHosts.push(host);
    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
      {
        dependency: host.dependency,
        freezeCapability: {} as LotteryEvidenceCaptureQuiescenceFreezeCapability,
        activationDatabasePath: "must-not-be-opened.sqlite",
        targetRootDirectory: "must-not-be-opened",
        anchor,
        anchorTrustedKeys,
        archiveTrustedKeys,
      },
    );

    expect(report.status).toBe("recovery-required");
    expect(report.errors).toContain(
      "diagnostic_requires_valid_coordinator_freeze_capability:",
    );
    expect(report.pointer).toBeNull();
    expect(report.sqlite).toBeNull();
  });

  it("fails closed on an empty authoritative pointer and preserves source database bytes", async () => {
    const root = makeRoot();
    const activationPath = join(root, "activation.sqlite");
    const targetRoot = join(root, "targets");
    const registryPath = join(
      targetRoot,
      "recovery-target-pair-registry.sqlite",
    );
    mkdirSync(targetRoot);
    createActivationDb(activationPath, false);
    createRegistryDb(registryPath);
    const beforeActivation = sha256(activationPath);
    const beforeRegistry = sha256(registryPath);
    const activationEntriesBefore = readdirSync(root).sort();
    const targetEntriesBefore = readdirSync(targetRoot).sort();

    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
      {
        ...(await createDiagnosticFreeze(root)),
        activationDatabasePath: activationPath,
        targetRootDirectory: targetRoot,
        anchor,
        anchorTrustedKeys,
        archiveTrustedKeys,
      },
    );

    expect(report.status).toBe("recovery-required");
    expect(report.errors).toContain("diagnostic_activation_pointer_missing");
    expect(report.pointer).toBeNull();
    expect(sha256(activationPath)).toBe(beforeActivation);
    expect(sha256(registryPath)).toBe(beforeRegistry);
    expect(readdirSync(root).sort()).toEqual(activationEntriesBefore);
    expect(readdirSync(targetRoot).sort()).toEqual(targetEntriesBefore);
  });

  it("fails closed on a missing registry pair without writing to activation or registry databases", async () => {
    const root = makeRoot();
    const activationPath = join(root, "activation.sqlite");
    const targetRoot = join(root, "targets");
    const registryPath = join(
      targetRoot,
      "recovery-target-pair-registry.sqlite",
    );
    const { mkdirSync } = await import("node:fs");
    mkdirSync(targetRoot);
    createActivationDb(activationPath, true);
    createRegistryDb(registryPath);
    const beforeActivation = sha256(activationPath);
    const beforeRegistry = sha256(registryPath);
    const entriesBefore = readdirSync(targetRoot).sort();

    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
      {
        ...(await createDiagnosticFreeze(root)),
        activationDatabasePath: activationPath,
        targetRootDirectory: targetRoot,
        anchor,
        anchorTrustedKeys,
        archiveTrustedKeys,
      },
    );

    expect(report.status).toBe("recovery-required");
    expect(report.errors).toContain(
      "diagnostic_registry_pair_missing_or_ambiguous",
    );
    expect(report.pointer).toMatchObject({
      generation: 1,
      activationId: "activation-001",
      auditStoreId: "audit-001",
      archiveStoreId: "archive-001",
    });
    expect(sha256(activationPath)).toBe(beforeActivation);
    expect(sha256(registryPath)).toBe(beforeRegistry);
    expect(readdirSync(targetRoot).sort()).toEqual(entriesBefore);
    expect(
      serializeLotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport(report),
    ).toContain('"readOnly": true');
  });
});
