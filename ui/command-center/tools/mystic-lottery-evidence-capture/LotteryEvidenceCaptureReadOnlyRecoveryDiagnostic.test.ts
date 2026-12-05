import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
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
import type {
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";

const roots: string[] = [];

function makeRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "xosomb-readonly-diagnostic-test-"));
  roots.push(root);
  return root;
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

const anchor = {} as LotteryEvidenceCaptureIndependentRecoveryAnchorStatement;
const anchorTrustedKeys = {} as LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
const archiveTrustedKeys = {} as LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic", () => {
  it("refuses to inspect state unless capture admission is explicitly frozen", async () => {
    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic({
      captureAdmissionFrozen: false,
      activationDatabasePath: "must-not-be-opened.sqlite",
      targetRootDirectory: "must-not-be-opened",
      anchor,
      anchorTrustedKeys,
      archiveTrustedKeys,
    });

    expect(report.status).toBe("recovery-required");
    expect(report.errors).toContain("diagnostic_requires_capture_admission_frozen");
    expect(report.pointer).toBeNull();
    expect(report.sqlite).toBeNull();
  });

  it("fails closed on an empty authoritative pointer and preserves source database bytes", async () => {
    const root = makeRoot();
    const activationPath = join(root, "activation.sqlite");
    const targetRoot = join(root, "targets");
    const registryPath = join(targetRoot, "recovery-target-pair-registry.sqlite");
    const { mkdirSync } = await import("node:fs");
    mkdirSync(targetRoot);
    createActivationDb(activationPath, false);
    createRegistryDb(registryPath);
    const beforeActivation = sha256(activationPath);
    const beforeRegistry = sha256(registryPath);
    const activationEntriesBefore = readdirSync(root).sort();
    const targetEntriesBefore = readdirSync(targetRoot).sort();

    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic({
      captureAdmissionFrozen: true,
      activationDatabasePath: activationPath,
      targetRootDirectory: targetRoot,
      anchor,
      anchorTrustedKeys,
      archiveTrustedKeys,
    });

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
    const registryPath = join(targetRoot, "recovery-target-pair-registry.sqlite");
    const { mkdirSync } = await import("node:fs");
    mkdirSync(targetRoot);
    createActivationDb(activationPath, true);
    createRegistryDb(registryPath);
    const beforeActivation = sha256(activationPath);
    const beforeRegistry = sha256(registryPath);
    const entriesBefore = readdirSync(targetRoot).sort();

    const report = await createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic({
      captureAdmissionFrozen: true,
      activationDatabasePath: activationPath,
      targetRootDirectory: targetRoot,
      anchor,
      anchorTrustedKeys,
      archiveTrustedKeys,
    });

    expect(report.status).toBe("recovery-required");
    expect(report.errors).toContain("diagnostic_registry_pair_missing_or_ambiguous");
    expect(report.pointer).toMatchObject({
      generation: 1,
      activationId: "activation-001",
      auditStoreId: "audit-001",
      archiveStoreId: "archive-001",
    });
    expect(sha256(activationPath)).toBe(beforeActivation);
    expect(sha256(registryPath)).toBe(beforeRegistry);
    expect(readdirSync(targetRoot).sort()).toEqual(entriesBefore);
    expect(serializeLotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport(report)).toContain(
      '"readOnly": true',
    );
  });
});
