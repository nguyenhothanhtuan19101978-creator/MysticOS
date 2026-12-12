import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

import { LotteryEvidenceCaptureQuiescenceCoordinator } from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";
import {
  CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
  HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V1_DIGEST,
  HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
  migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3,
} from "./LotteryEvidenceCaptureQuiescenceManifestMigration.js";
import {
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES,
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS,
} from "./LotteryEvidenceCaptureQuiescenceParticipants.js";

function fixture() {
  const directory = mkdtempSync(join(tmpdir(), "mystic-manifest-migration-"));
  const databasePath = join(directory, "coordinator.sqlite");
  const coordinator = new LotteryEvidenceCaptureQuiescenceCoordinator({
    databasePath,
    busyTimeoutMs: 1_000,
    hostId: "migration-test-host",
    processId: 5151,
  });
  coordinator.close();
  const database = new DatabaseSync(databasePath);
  database
    .prepare(
      "UPDATE lottery_evidence_capture_quiescence_state SET participant_manifest_digest = ? WHERE singleton_id = 1",
    )
    .run(HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST);
  database.close();
  return {
    directory,
    databasePath,
    cleanup() {
      rmSync(directory, { recursive: true, force: true });
    },
  };
}

function readState(databasePath: string): Record<string, unknown> {
  const database = new DatabaseSync(databasePath);
  try {
    return database
      .prepare("SELECT * FROM lottery_evidence_capture_quiescence_state")
      .get() as Record<string, unknown>;
  } finally {
    database.close();
  }
}

function fileHash(databasePath: string): string {
  return createHash("sha256")
    .update(readFileSync(databasePath))
    .digest("hex");
}

const CANONICAL_PARTICIPANTS = [
  "activation.bootstrap",
  "activation.cas",
  "anchor.advance",
  "anchor.prepared.bootstrap",
  "anchor.prepared.clear",
  "anchor.prepared.persist",
  "anchor.provider.cas",
  "archive.append",
  "archive.bootstrap",
  "archive.restore",
  "attempt.bootstrap",
  "attempt.mark-audited",
  "attempt.mark-stored",
  "attempt.renew",
  "attempt.reserve",
  "audit.append",
  "audit.bootstrap",
  "audit.outbox.acknowledge",
  "audit.outbox.prepare",
  "audit.restore",
  "capture.worker.direct",
  "capture.worker.runtime",
  "capture.xosomb.direct",
  "object.publish",
  "recovery.factory",
  "recovery.orchestrator",
  "recovery.restore",
  "registry.bootstrap",
  "registry.register",
] as const;

const HISTORICAL_MANIFEST_V2_OPERATIONS = {
  "anchor.advance": [
    "anchor.advance",
    "anchor.prepared.clear",
    "anchor.prepared.persist",
    "anchor.provider.cas",
  ],
  "checkpoint.recovery": [
    "archive.append",
    "audit.outbox.acknowledge",
    "audit.outbox.prepare",
  ],
  "lottery-worker.capture": [
    "anchor.advance",
    "anchor.prepared.clear",
    "anchor.prepared.persist",
    "anchor.provider.cas",
    "archive.append",
    "attempt.mark-audited",
    "attempt.mark-stored",
    "attempt.renew",
    "attempt.reserve",
    "audit.append",
    "audit.outbox.acknowledge",
    "audit.outbox.prepare",
    "capture.worker.direct",
    "object.publish",
  ],
  "lottery-worker.runtime-capture": [
    "anchor.advance",
    "anchor.prepared.clear",
    "anchor.prepared.persist",
    "anchor.provider.cas",
    "archive.append",
    "attempt.mark-audited",
    "attempt.mark-stored",
    "attempt.renew",
    "attempt.reserve",
    "audit.append",
    "audit.outbox.acknowledge",
    "audit.outbox.prepare",
    "capture.worker.direct",
    "capture.worker.runtime",
    "object.publish",
  ],
  "recovery.factory": [
    "archive.bootstrap",
    "audit.bootstrap",
    "recovery.factory",
  ],
  "recovery.orchestrator": [
    "activation.bootstrap",
    "activation.cas",
    "archive.bootstrap",
    "archive.restore",
    "audit.bootstrap",
    "audit.restore",
    "recovery.factory",
    "recovery.orchestrator",
    "recovery.restore",
    "registry.bootstrap",
    "registry.register",
  ],
  "recovery.restore": [
    "archive.restore",
    "audit.restore",
    "recovery.restore",
  ],
  "xosomb.capture": [
    "attempt.mark-audited",
    "attempt.mark-stored",
    "attempt.renew",
    "attempt.reserve",
    "audit.append",
    "capture.xosomb.direct",
    "object.publish",
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>;

const TARGET_MANIFEST_V3_OPERATIONS = {
  ...HISTORICAL_MANIFEST_V2_OPERATIONS,
  "recovery.orchestrator": [
    "activation.bootstrap",
    "activation.cas",
    "archive.append",
    "archive.bootstrap",
    "archive.restore",
    "audit.bootstrap",
    "audit.restore",
    "recovery.factory",
    "recovery.orchestrator",
    "recovery.restore",
    "registry.bootstrap",
    "registry.register",
  ],
  "recovery.restore": [
    "archive.append",
    "archive.restore",
    "audit.restore",
    "recovery.restore",
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>;

function canonicalManifestBytes(
  schemaVersion: number,
  operations: Readonly<Record<string, readonly string[]>>,
  participants: readonly string[] = CANONICAL_PARTICIPANTS,
): string {
  const canonicalOperations = Object.entries(operations)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([kind, ids]) => [kind, [...ids].sort()]);
  return JSON.stringify({
    schemaVersion,
    participants: [...participants].sort(),
    operations: canonicalOperations,
  });
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

const HISTORICAL_MANIFEST_V1_CANONICAL_BYTES = canonicalManifestBytes(
  1,
  HISTORICAL_MANIFEST_V2_OPERATIONS,
);
const HISTORICAL_MANIFEST_V2_CANONICAL_BYTES = canonicalManifestBytes(
  2,
  HISTORICAL_MANIFEST_V2_OPERATIONS,
);
const TARGET_MANIFEST_V3_CANONICAL_BYTES = canonicalManifestBytes(
  3,
  TARGET_MANIFEST_V3_OPERATIONS,
);

function currentPolicyCanonicalBytes(): string {
  return canonicalManifestBytes(
    3,
    LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES,
    LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS,
  );
}

function seedPreservedRows(databasePath: string): void {
  const database = new DatabaseSync(databasePath);
  try {
    const metadata = database
      .prepare(
        "SELECT database_uuid FROM lottery_evidence_capture_quiescence_metadata WHERE singleton_id = 1",
      )
      .get() as { database_uuid: string };
    database
      .prepare(
        "UPDATE lottery_evidence_capture_quiescence_metadata SET takeover_generation = 1 WHERE singleton_id = 1",
      )
      .run();
    database
      .prepare(
        "INSERT INTO lottery_evidence_capture_quiescence_freeze_receipts (freeze_id, epoch, owner_instance_id, owner_host, owner_pid, participant_manifest_digest, started_at, completed_at, result, active_lease_count, diagnostic_report_sha256, reason_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        "preserved-freeze-001",
        1,
        "preserved-owner",
        "preserved-host",
        5155,
        HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
        "2026-12-11T08:00:00.000Z",
        "2026-12-11T08:01:00.000Z",
        "completed",
        0,
        "a".repeat(64),
        null,
      );
    database
      .prepare(
        "INSERT INTO lottery_evidence_capture_quiescence_owner_termination_receipts (receipt_id, freeze_id, epoch, lease_id, lease_snapshot_json, authority_id, authority_public_key_sha256, evidence_reference, evidence_sha256, attestation_sha256, signature_sha256, verified_at, reconciled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        "preserved-owner-receipt",
        "preserved-freeze-001",
        1,
        "preserved-reconciled-lease",
        JSON.stringify({ leaseId: "preserved-reconciled-lease", epoch: 1 }),
        "preserved-supervisor",
        "b".repeat(64),
        "incident:preserved/owner",
        "c".repeat(64),
        "d".repeat(64),
        "e".repeat(64),
        "2026-12-11T08:02:00.000Z",
        "2026-12-11T08:03:00.000Z",
      );
    database
      .prepare(
        "INSERT INTO lottery_evidence_capture_quiescence_takeover_challenges (challenge_id, challenge, created_at, expires_at, status) VALUES (?, ?, ?, ?, ?)",
      )
      .run(
        "preserved-challenge-001",
        "preserved-challenge-token",
        "2026-12-11T08:04:00.000Z",
        "2026-12-11T09:04:00.000Z",
        "CONSUMED",
      );
    database
      .prepare(
        "INSERT INTO lottery_evidence_capture_quiescence_takeover_receipts (receipt_id, takeover_generation, database_uuid, freeze_id, freeze_epoch, prior_mode, prior_owner_instance_id, prior_owner_host, prior_owner_pid, new_owner_instance_id, new_owner_host, new_owner_pid, challenge_id, challenge_sha256, participant_manifest_digest, lease_inventory_sha256, authority_id, authority_public_key_sha256, evidence_reference, evidence_sha256, attestation_sha256, signature_sha256, verified_at, taken_over_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        "preserved-takeover-receipt",
        1,
        metadata.database_uuid,
        "preserved-freeze-001",
        1,
        "FROZEN",
        "previous-owner",
        "previous-host",
        5156,
        "current-owner",
        "current-host",
        5157,
        "preserved-challenge-001",
        "f".repeat(64),
        HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
        "1".repeat(64),
        "preserved-supervisor",
        "2".repeat(64),
        "incident:preserved/takeover",
        "3".repeat(64),
        "4".repeat(64),
        "5".repeat(64),
        "2026-12-11T08:05:00.000Z",
        "2026-12-11T08:06:00.000Z",
      );
  } finally {
    database.close();
  }
}

function readPreservationSnapshot(databasePath: string) {
  const database = new DatabaseSync(databasePath);
  try {
    return {
      metadata: database
        .prepare(
          "SELECT * FROM lottery_evidence_capture_quiescence_metadata ORDER BY singleton_id",
        )
        .all(),
      freezeReceipts: database
        .prepare(
          "SELECT * FROM lottery_evidence_capture_quiescence_freeze_receipts ORDER BY freeze_id",
        )
        .all(),
      ownerTerminationReceipts: database
        .prepare(
          "SELECT * FROM lottery_evidence_capture_quiescence_owner_termination_receipts ORDER BY receipt_id",
        )
        .all(),
      takeoverChallenges: database
        .prepare(
          "SELECT * FROM lottery_evidence_capture_quiescence_takeover_challenges ORDER BY challenge_id",
        )
        .all(),
      takeoverReceipts: database
        .prepare(
          "SELECT * FROM lottery_evidence_capture_quiescence_takeover_receipts ORDER BY receipt_id",
        )
        .all(),
    };
  } finally {
    database.close();
  }
}

describe("LotteryEvidenceCaptureQuiescenceManifestMigration", () => {
  it("pins canonical v1/v2/v3 manifests independently of the mutable live policy", () => {
    expect(sha256(HISTORICAL_MANIFEST_V1_CANONICAL_BYTES)).toBe(
      HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V1_DIGEST,
    );
    expect(sha256(HISTORICAL_MANIFEST_V2_CANONICAL_BYTES)).toBe(
      HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
    );
    expect(sha256(TARGET_MANIFEST_V3_CANONICAL_BYTES)).toBe(
      CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
    );
    expect(currentPolicyCanonicalBytes()).toBe(
      TARGET_MANIFEST_V3_CANONICAL_BYTES,
    );
    expect(LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS).toHaveLength(29);
    expect([...LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS].sort()).toEqual(
      [...CANONICAL_PARTICIPANTS].sort(),
    );
    expect(
      HISTORICAL_MANIFEST_V2_OPERATIONS["recovery.restore"],
    ).not.toContain("archive.append");
    expect(
      HISTORICAL_MANIFEST_V2_OPERATIONS["recovery.orchestrator"],
    ).not.toContain("archive.append");
    expect(
      TARGET_MANIFEST_V3_OPERATIONS["recovery.restore"],
    ).toContain("archive.append");
    expect(
      TARGET_MANIFEST_V3_OPERATIONS["recovery.orchestrator"],
    ).toContain("archive.append");
  });

  it("migrates once, changes only the manifest digest and writes one immutable database-bound receipt", () => {
    const f = fixture();
    seedPreservedRows(f.databasePath);
    const before = readState(f.databasePath);
    const preservedBefore = readPreservationSnapshot(f.databasePath);
    const migratedAt = "2026-12-12T12:00:00.000Z";
    try {
      const result = migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
        databasePath: f.databasePath,
        busyTimeoutMs: 1_000,
        now: () => new Date(migratedAt),
      });
      expect(result).toMatchObject({
        disposition: "migrated",
        epoch: before.epoch,
        migratedAt,
      });
      const after = readState(f.databasePath);
      expect({
        ...after,
        participant_manifest_digest: before.participant_manifest_digest,
      }).toEqual(before);
      expect(after.participant_manifest_digest).toBe(
        CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
      );
      expect(readPreservationSnapshot(f.databasePath)).toEqual(preservedBefore);

      const database = new DatabaseSync(f.databasePath);
      try {
        const receipts = database
          .prepare(
            "SELECT * FROM lottery_evidence_capture_quiescence_manifest_migration_receipts",
          )
          .all() as Array<Record<string, unknown>>;
        expect(receipts).toHaveLength(1);
        expect(receipts[0]).toMatchObject({
          receipt_id: result.receiptId,
          database_uuid: result.databaseUuid,
          migration_id: "participant-manifest-v2-to-v3",
          old_manifest_schema_version: 2,
          new_manifest_schema_version: 3,
          old_manifest_digest:
            HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
          new_manifest_digest:
            CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
          observed_epoch: before.epoch,
          migrated_at: migratedAt,
        });
        expect(() =>
          database
            .prepare(
              "UPDATE lottery_evidence_capture_quiescence_manifest_migration_receipts SET migration_id = 'forged'",
            )
            .run(),
        ).toThrow("append-only");
        expect(() =>
          database
            .prepare(
              "DELETE FROM lottery_evidence_capture_quiescence_manifest_migration_receipts",
            )
            .run(),
        ).toThrow("append-only");
      } finally {
        database.close();
      }

      expect(
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toMatchObject({
        disposition: "already-applied",
        receiptId: result.receiptId,
        databaseUuid: result.databaseUuid,
        epoch: before.epoch,
      });
      const reopened = new LotteryEvidenceCaptureQuiescenceCoordinator({
        databasePath: f.databasePath,
        hostId: "migration-test-host",
        processId: 5151,
      });
      reopened.close();
    } finally {
      f.cleanup();
    }
  });

  it("returns already-applied after later coordinator activity without requiring OPEN mode or zero leases", () => {
    const f = fixture();
    try {
      const first = migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
        databasePath: f.databasePath,
        now: () => new Date("2026-12-12T12:00:00.000Z"),
      });
      const database = new DatabaseSync(f.databasePath);
      try {
        database
          .prepare(
            "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'FROZEN', epoch = 1, freeze_id = ?, freeze_owner_instance_id = ?, freeze_owner_host = ?, freeze_owner_pid = ?, freeze_started_at = ? WHERE singleton_id = 1",
          )
          .run(
            "later-freeze",
            "later-owner-instance",
            "later-host",
            6161,
            "2026-12-12T12:01:00.000Z",
          );
        database
          .prepare(
            "INSERT INTO lottery_evidence_capture_quiescence_operation_leases (lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, owner_host, owner_pid, owner_instance_id, acquired_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          )
          .run(
            "later-active-lease",
            1,
            "xosomb.capture",
            JSON.stringify(["capture.xosomb.direct"]),
            CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
            "later-host",
            6162,
            "later-worker",
            "2026-12-12T12:01:01.000Z",
          );
      } finally {
        database.close();
      }
      const beforeRepeatHash = fileHash(f.databasePath);
      expect(
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toMatchObject({
        disposition: "already-applied",
        receiptId: first.receiptId,
        databaseUuid: first.databaseUuid,
        epoch: 1,
        migratedAt: "2026-12-12T12:00:00.000Z",
      });
      expect(fileHash(f.databasePath)).toBe(beforeRepeatHash);
    } finally {
      f.cleanup();
    }
  });

  it.each(["FREEZING", "FROZEN", "RECOVERY_REQUIRED"] as const)(
    "rejects %s and preserves the closed database file byte-for-byte",
    (mode) => {
      const f = fixture();
      try {
        const database = new DatabaseSync(f.databasePath);
        database
          .prepare(
            "UPDATE lottery_evidence_capture_quiescence_state SET mode = ? WHERE singleton_id = 1",
          )
          .run(mode);
        database.close();
        const beforeHash = fileHash(f.databasePath);
        expect(() =>
          migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
            databasePath: f.databasePath,
          }),
        ).toThrow("only while coordinator mode is OPEN");
        expect(fileHash(f.databasePath)).toBe(beforeHash);
      } finally {
        f.cleanup();
      }
    },
  );

  it("rejects active leases without deleting them or changing the database file", () => {
    const f = fixture();
    try {
      const database = new DatabaseSync(f.databasePath);
      database
        .prepare(
          "INSERT INTO lottery_evidence_capture_quiescence_operation_leases (lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, owner_host, owner_pid, owner_instance_id, acquired_at) VALUES (?, 0, ?, ?, ?, ?, ?, ?, ?)",
        )
        .run(
          "held-lease",
          "xosomb.capture",
          JSON.stringify(["capture.xosomb.direct"]),
          HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
          "synthetic-host",
          5152,
          "synthetic-owner",
          "2026-12-12T00:00:00.000Z",
        );
      database.close();
      const beforeHash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("zero active operation leases");
      expect(fileHash(f.databasePath)).toBe(beforeHash);
      expect(readState(f.databasePath).participant_manifest_digest).toBe(
        HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
      );
    } finally {
      f.cleanup();
    }
  });

  it.each([
    ["freeze_id", "synthetic-freeze"],
    ["freeze_owner_instance_id", "synthetic-owner"],
    ["freeze_owner_host", "synthetic-host"],
    ["freeze_owner_pid", 5153],
    ["freeze_started_at", "2026-12-12T00:00:00.000Z"],
  ] as const)("rejects non-null freeze identity field %s", (column, value) => {
    const f = fixture();
    try {
      const database = new DatabaseSync(f.databasePath);
      database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET " +
            column +
            " = ? WHERE singleton_id = 1",
        )
        .run(value);
      database.close();
      const beforeHash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("freeze identity");
      expect(fileHash(f.databasePath)).toBe(beforeHash);
    } finally {
      f.cleanup();
    }
  });

  it("rejects unknown manifest digests and v3 state without a receipt without changing the database", () => {
    const f = fixture();
    try {
      const database = new DatabaseSync(f.databasePath);
      database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET participant_manifest_digest = ? WHERE singleton_id = 1",
        )
        .run("f".repeat(64));
      database.close();
      const beforeUnknownHash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("exact historical manifest-v2 digest");
      expect(fileHash(f.databasePath)).toBe(beforeUnknownHash);

      const reset = new DatabaseSync(f.databasePath);
      reset
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET participant_manifest_digest = ? WHERE singleton_id = 1",
        )
        .run(CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST);
      reset.close();
      const beforeV3Hash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("v3 digest requires exactly one completed migration receipt");
      expect(fileHash(f.databasePath)).toBe(beforeV3Hash);
    } finally {
      f.cleanup();
    }
  });

  it("rejects missing .35 metadata without recreating database identity", () => {
    const f = fixture();
    try {
      const database = new DatabaseSync(f.databasePath);
      database.exec(
        "DROP TABLE lottery_evidence_capture_quiescence_metadata",
      );
      database.close();
      const beforeHash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("required table is missing");
      expect(fileHash(f.databasePath)).toBe(beforeHash);
    } finally {
      f.cleanup();
    }
  });

  it("rejects malformed .35 database identity without mutation", () => {
    const f = fixture();
    try {
      const database = new DatabaseSync(f.databasePath);
      database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_metadata SET database_uuid = ? WHERE singleton_id = 1",
        )
        .run("not-a-uuid");
      database.close();
      const beforeHash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("metadata singleton/database UUID/takeover generation is invalid");
      expect(fileHash(f.databasePath)).toBe(beforeHash);
    } finally {
      f.cleanup();
    }
  });

  it("rejects missing append-only protections without repairing them", () => {
    const f = fixture();
    try {
      const database = new DatabaseSync(f.databasePath);
      database.exec(
        "DROP TRIGGER lottery_evidence_capture_quiescence_takeover_receipts_no_delete",
      );
      database.close();
      const beforeHash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("append-only trigger");
      expect(fileHash(f.databasePath)).toBe(beforeHash);
    } finally {
      f.cleanup();
    }
  });


    const f = fixture();
    try {
      const database = new DatabaseSync(f.databasePath);
      database.exec(
        "DROP TRIGGER lottery_evidence_capture_quiescence_takeover_receipts_no_delete",
      );
      database.close();
      const beforeHash = fileHash(f.databasePath);
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: f.databasePath,
        }),
      ).toThrow("append-only trigger");
      expect(fileHash(f.databasePath)).toBe(beforeHash);
    } finally {
      f.cleanup();
    }
  });

  it("rejects a missing path without creating a file or parent directory", () => {
    const f = fixture();
    try {
      const missing = join(f.directory, "missing", "coordinator.sqlite");
      expect(() =>
        migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({
          databasePath: missing,
        }),
      ).toThrow("does not exist");
      expect(() => readFileSync(missing)).toThrow();
    } finally {
      f.cleanup();
    }
  });

  it("serializes concurrent independent processes into one transition and one receipt", async () => {
    const f = fixture();
    try {
      const moduleUrl = pathToFileURL(
        join(
          process.cwd(),
          "tools",
          "mystic-lottery-evidence-capture",
          "LotteryEvidenceCaptureQuiescenceManifestMigration.ts",
        ),
      ).href;
      const source = [
        'import { migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3 } from ' +
          JSON.stringify(moduleUrl) +
          ";",
        "const result = migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3({ databasePath: process.argv.at(-1), busyTimeoutMs: 5000 });",
        "process.stdout.write(JSON.stringify(result));",
      ].join("\n");
      const runChild = (): Promise<{ disposition: string }> =>
        new Promise((resolve, reject) => {
          const child = spawn(
            process.execPath,
            ["--input-type=module", "-e", source, f.databasePath],
            { stdio: ["ignore", "pipe", "pipe"] },
          );
          let stdout = "";
          let stderr = "";
          child.stdout.setEncoding("utf8");
          child.stderr.setEncoding("utf8");
          child.stdout.on("data", (chunk: string) => {
            stdout += chunk;
          });
          child.stderr.on("data", (chunk: string) => {
            stderr += chunk;
          });
          child.once("error", reject);
          child.once("close", (code) => {
            if (code !== 0) {
              reject(new Error("migration child failed: " + stderr));
              return;
            }
            try {
              resolve(JSON.parse(stdout) as { disposition: string });
            } catch (error) {
              reject(error);
            }
          });
        });

      const results = await Promise.all([runChild(), runChild()]);
      expect(results.map((result) => result.disposition).sort()).toEqual([
        "already-applied",
        "migrated",
      ]);
      const database = new DatabaseSync(f.databasePath);
      try {
        expect(
          database
            .prepare(
              "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_manifest_migration_receipts",
            )
            .get(),
        ).toEqual({ count: 1 });
      } finally {
        database.close();
      }
    } finally {
      f.cleanup();
    }
  });
});
