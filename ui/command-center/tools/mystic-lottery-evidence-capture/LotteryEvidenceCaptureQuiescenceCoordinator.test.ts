import { spawn } from "node:child_process";
import {
  createHash,
  generateKeyPairSync,
  sign,
  type KeyObject,
} from "node:crypto";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

import {
  LotteryEvidenceCaptureQuiescenceCoordinator,
  type LotteryEvidenceCaptureQuiescenceOperationLease,
} from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";
import {
  serializeLotteryEvidenceCaptureQuiescenceOwnerTerminationPayload,
  type LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation,
} from "./LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation.js";
import {} from "./LotteryEvidenceCaptureQuiescenceParticipants.js";

function fixture() {
  const directory = mkdtempSync(
    join(tmpdir(), "mystic-quiescence-coordinator-"),
  );
  const databasePath = join(directory, "coordinator.sqlite");
  return {
    directory,
    databasePath,
    cleanup() {
      rmSync(directory, { recursive: true, force: true });
    },
  };
}

function coordinator(
  databasePath: string,
  ownerTerminationAuthorities: readonly {
    readonly authorityId: string;
    readonly publicKeyPem: string;
  }[] = [],
) {
  return new LotteryEvidenceCaptureQuiescenceCoordinator({
    databasePath,
    busyTimeoutMs: 2_000,
    hostId: "synthetic-host",
    processId: 4242,
    ownerTerminationAuthorities,
  });
}

function legacyManifestDigest(): string {
  return "f558268df239b7e8b2f557fdcd7ab4d1bbc088b6cf4c38b5567df825aae9de92";
}

function insertSyntheticStaleLease(
  databasePath: string,
  participantManifestDigest: string,
): void {
  const db = new DatabaseSync(databasePath);
  try {
    db.prepare(
      "INSERT INTO lottery_evidence_capture_quiescence_operation_leases (" +
        "lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, " +
        "owner_host, owner_pid, owner_instance_id, acquired_at" +
        ") VALUES (?, 0, ?, ?, ?, ?, ?, ?, ?)",
    ).run(
      "stale-owner-lease-001",
      "xosomb.capture",
      JSON.stringify(["capture.xosomb.direct"]),
      participantManifestDigest,
      "synthetic-host",
      9191,
      "terminated-owner-instance-001",
      // Deliberately predate every freeze in this synthetic fixture.
      "2020-01-01T00:00:00.000Z",
    );
  } finally {
    db.close();
  }
}

function signedOwnerTerminationAttestation(
  lease: LotteryEvidenceCaptureQuiescenceOperationLease,
  reconciliation: { readonly freezeId: string; readonly epoch: number },
  privateKey: KeyObject,
  verifiedAt = new Date().toISOString(),
): LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation {
  const payload = {
    schemaVersion: 1 as const,
    authorityId: "test-host-supervisor",
    decision: "owner_terminated_no_further_writes" as const,
    reconciliation,
    lease,
    evidence: {
      reference: "incident:host-supervisor/termination-001",
      sha256: "b".repeat(64),
      verifiedAt,
    },
  };
  return {
    payload,
    signatureBase64: sign(
      null,
      Buffer.from(
        serializeLotteryEvidenceCaptureQuiescenceOwnerTerminationPayload(
          payload,
        ),
        "utf8",
      ),
      privateKey,
    ).toString("base64"),
  };
}

describe("LotteryEvidenceCaptureQuiescenceCoordinator", () => {
  it("initializes a durable OPEN state and a fixed participant-manifest digest", () => {
    const f = fixture();
    const first = coordinator(f.databasePath);
    const digest = first.participantManifestDigest;
    try {
      expect(digest).toMatch(/^[a-f0-9]{64}$/);
      expect(first.getStatus()).toMatchObject({
        schemaVersion: 3,
        mode: "OPEN",
        epoch: 0,
        activeLeaseCount: 0,
        participantManifestDigest: digest,
      });
    } finally {
      first.close();
    }

    const reopened = coordinator(f.databasePath);
    try {
      expect(reopened.getStatus()).toMatchObject({
        mode: "OPEN",
        epoch: 0,
        activeLeaseCount: 0,
        participantManifestDigest: digest,
      });
    } finally {
      reopened.close();
      f.cleanup();
    }
  });

  it("migrates a schema-v1 coordinator only when it is OPEN and has no active leases", () => {
    const f = fixture();
    const initial = coordinator(f.databasePath);
    initial.close();

    const db = new DatabaseSync(f.databasePath);
    try {
      db.prepare(
        "UPDATE lottery_evidence_capture_quiescence_state SET schema_version = 1, participant_manifest_digest = ? WHERE singleton_id = 1",
      ).run(legacyManifestDigest());
    } finally {
      db.close();
    }

    const migrated = coordinator(f.databasePath);
    try {
      expect(migrated.getStatus()).toMatchObject({
        schemaVersion: 3,
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      migrated.close();
      f.cleanup();
    }
  });

  it("refuses schema-v1 migration when any persisted lease remains", () => {
    const f = fixture();
    const initial = coordinator(f.databasePath);
    initial.close();

    const db = new DatabaseSync(f.databasePath);
    try {
      db.prepare(
        "UPDATE lottery_evidence_capture_quiescence_state SET schema_version = 1, participant_manifest_digest = ? WHERE singleton_id = 1",
      ).run(legacyManifestDigest());
    } finally {
      db.close();
    }
    insertSyntheticStaleLease(f.databasePath, legacyManifestDigest());

    expect(() => coordinator(f.databasePath)).toThrow(
      "schema v1 migration requires matching manifest, OPEN mode and zero active leases",
    );

    const verify = new DatabaseSync(f.databasePath);
    try {
      const state = verify
        .prepare(
          "SELECT schema_version, mode FROM lottery_evidence_capture_quiescence_state WHERE singleton_id = 1",
        )
        .get() as { schema_version: number; mode: string };
      const leases = verify
        .prepare(
          "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_operation_leases",
        )
        .get() as { count: number };
      expect(state).toEqual({ schema_version: 1, mode: "OPEN" });
      expect(leases.count).toBe(1);
    } finally {
      verify.close();
      f.cleanup();
    }
  });

  it.each(["OPEN", "FREEZING", "FROZEN", "RECOVERY_REQUIRED"] as const)(
    "migrates schema v2 from %s while preserving state, leases and .33 receipts",
    (mode) => {
      const f = fixture();
      const initial = coordinator(f.databasePath);
      const manifestDigest =
        "1ebf453066706558b0850a7ade2292df0ffe83b1ae1362b3016acf1aaac69617";
      initial.close();
      const db = new DatabaseSync(f.databasePath);
      let beforeState: Record<string, unknown>;
      let beforeLeases: unknown[];
      let beforeReceipts: unknown[];
      try {
        const activeFreeze = mode !== "OPEN";
        db.prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET schema_version = 2, participant_manifest_digest = ?, mode = ?, epoch = ?, freeze_id = ?, freeze_owner_instance_id = ?, freeze_owner_host = ?, freeze_owner_pid = ?, freeze_started_at = ?, last_error_code = ? WHERE singleton_id = 1",
        ).run(
          manifestDigest,
          mode,
          activeFreeze ? 4 : 0,
          activeFreeze ? "legacy-freeze-004" : null,
          activeFreeze ? "legacy-owner-instance" : null,
          activeFreeze ? "legacy-host" : null,
          activeFreeze ? 8181 : null,
          activeFreeze ? "2026-12-01T00:00:00.000Z" : null,
          mode === "RECOVERY_REQUIRED" ? "legacy_recovery_required" : null,
        );
        const insertLease = db.prepare(
          "INSERT INTO lottery_evidence_capture_quiescence_operation_leases (lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, owner_host, owner_pid, owner_instance_id, acquired_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        );
        insertLease.run(
          "legacy-lease-a",
          1,
          "xosomb.capture",
          JSON.stringify(["capture.xosomb.direct"]),
          manifestDigest,
          "legacy-host",
          8182,
          "legacy-worker-a",
          "2026-11-30T00:00:00.000Z",
        );
        insertLease.run(
          "legacy-lease-b",
          2,
          "lottery-worker.capture",
          JSON.stringify(["capture.lottery.direct"]),
          manifestDigest,
          "legacy-host",
          8183,
          "legacy-worker-b",
          "2026-11-30T00:01:00.000Z",
        );
        db.prepare(
          "INSERT INTO lottery_evidence_capture_quiescence_owner_termination_receipts (receipt_id, freeze_id, epoch, lease_id, lease_snapshot_json, authority_id, authority_public_key_sha256, evidence_reference, evidence_sha256, attestation_sha256, signature_sha256, verified_at, reconciled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        ).run(
          "legacy-reconciliation-receipt",
          "legacy-freeze-003",
          3,
          "already-reconciled-lease",
          JSON.stringify({ leaseId: "already-reconciled-lease", epoch: 2 }),
          "legacy-supervisor",
          "a".repeat(64),
          "incident:legacy/receipt",
          "b".repeat(64),
          "c".repeat(64),
          "d".repeat(64),
          "2026-11-30T00:02:00.000Z",
          "2026-11-30T00:03:00.000Z",
        );
        beforeState = db
          .prepare(
            "SELECT * FROM lottery_evidence_capture_quiescence_state WHERE singleton_id = 1",
          )
          .get() as Record<string, unknown>;
        beforeLeases = db
          .prepare(
            "SELECT * FROM lottery_evidence_capture_quiescence_operation_leases ORDER BY lease_id",
          )
          .all();
        beforeReceipts = db
          .prepare(
            "SELECT * FROM lottery_evidence_capture_quiescence_owner_termination_receipts ORDER BY receipt_id",
          )
          .all();
        db.exec("DROP TABLE lottery_evidence_capture_quiescence_metadata");
        db.exec(
          "DROP TABLE lottery_evidence_capture_quiescence_takeover_challenges",
        );
        db.exec(
          "DROP TABLE lottery_evidence_capture_quiescence_takeover_receipts",
        );
      } finally {
        db.close();
      }
      expect(() => coordinator(f.databasePath)).toThrow(
        "migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3()",
      );
      try {
        const verify = new DatabaseSync(f.databasePath);
        let databaseUuid: string;
        try {
          const afterState = verify
            .prepare(
              "SELECT * FROM lottery_evidence_capture_quiescence_state WHERE singleton_id = 1",
            )
            .get() as Record<string, unknown>;
          expect(afterState.schema_version).toBe(3);
          expect(afterState.participant_manifest_digest).toBe(manifestDigest);
          expect({ ...afterState, schema_version: 2 }).toEqual(beforeState);
          expect(
            verify
              .prepare(
                "SELECT * FROM lottery_evidence_capture_quiescence_operation_leases ORDER BY lease_id",
              )
              .all(),
          ).toEqual(beforeLeases);
          expect(
            verify
              .prepare(
                "SELECT * FROM lottery_evidence_capture_quiescence_owner_termination_receipts ORDER BY receipt_id",
              )
              .all(),
          ).toEqual(beforeReceipts);
          const metadata = verify
            .prepare(
              "SELECT database_uuid, takeover_generation FROM lottery_evidence_capture_quiescence_metadata WHERE singleton_id = 1",
            )
            .get() as { database_uuid: string; takeover_generation: number };
          expect(metadata.database_uuid).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
          );
          expect(metadata.takeover_generation).toBe(0);
          expect(
            verify
              .prepare(
                "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_takeover_challenges",
              )
              .get(),
          ).toEqual({ count: 0 });
          expect(
            verify
              .prepare(
                "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_takeover_receipts",
              )
              .get(),
          ).toEqual({ count: 0 });
          verify
            .prepare(
              "INSERT INTO lottery_evidence_capture_quiescence_takeover_receipts (receipt_id, takeover_generation, database_uuid, freeze_id, freeze_epoch, prior_mode, prior_owner_instance_id, prior_owner_host, prior_owner_pid, new_owner_instance_id, new_owner_host, new_owner_pid, challenge_id, challenge_sha256, participant_manifest_digest, lease_inventory_sha256, authority_id, authority_public_key_sha256, evidence_reference, evidence_sha256, attestation_sha256, signature_sha256, verified_at, taken_over_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            )
            .run(
              "synthetic-takeover-receipt",
              1,
              metadata.database_uuid,
              "freeze-001",
              1,
              "FROZEN",
              "old-owner",
              "old-host",
              1111,
              "new-owner",
              "new-host",
              2222,
              "challenge-001",
              "a".repeat(64),
              manifestDigest,
              "b".repeat(64),
              "test-supervisor",
              "c".repeat(64),
              "incident:test/takeover",
              "d".repeat(64),
              "e".repeat(64),
              "f".repeat(64),
              "2026-12-01T00:00:00.000Z",
              "2026-12-01T00:00:01.000Z",
            );
          expect(() =>
            verify
              .prepare(
                "UPDATE lottery_evidence_capture_quiescence_takeover_receipts SET authority_id = 'forged'",
              )
              .run(),
          ).toThrow("append-only");
          expect(() =>
            verify
              .prepare(
                "DELETE FROM lottery_evidence_capture_quiescence_takeover_receipts",
              )
              .run(),
          ).toThrow("append-only");
          expect(verify.prepare("PRAGMA integrity_check").get()).toEqual({
            integrity_check: "ok",
          });
          databaseUuid = metadata.database_uuid;
        } finally {
          verify.close();
        }

        expect(() => coordinator(f.databasePath)).toThrow(
          "migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3()",
        );
        const check = new DatabaseSync(f.databasePath);
        try {
          expect(
            (
              check
                .prepare(
                  "SELECT database_uuid FROM lottery_evidence_capture_quiescence_metadata WHERE singleton_id = 1",
                )
                .get() as { database_uuid: string }
            ).database_uuid,
          ).toBe(databaseUuid);
        } finally {
          check.close();
        }
      } finally {
        f.cleanup();
      }
    },
  );

  it("fails closed when a schema-v3 database identity row is missing instead of regenerating its UUID", () => {
    const f = fixture();
    const initial = coordinator(f.databasePath);
    initial.close();
    const db = new DatabaseSync(f.databasePath);
    try {
      db.prepare(
        "DELETE FROM lottery_evidence_capture_quiescence_metadata WHERE singleton_id = 1",
      ).run();
    } finally {
      db.close();
    }
    expect(() => coordinator(f.databasePath)).toThrow(
      "Quiescence coordinator metadata is malformed",
    );
    const verify = new DatabaseSync(f.databasePath);
    try {
      expect(
        verify
          .prepare(
            "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_metadata",
          )
          .get(),
      ).toEqual({ count: 0 });
      expect(
        (
          verify
            .prepare(
              "SELECT schema_version FROM lottery_evidence_capture_quiescence_state WHERE singleton_id = 1",
            )
            .get() as { schema_version: number }
        ).schema_version,
      ).toBe(3);
    } finally {
      verify.close();
      f.cleanup();
    }
  });
  it("rejects schema-v2 migration with a mismatched manifest and leaves the legacy state untouched", () => {
    const f = fixture();
    const initial = coordinator(f.databasePath);
    initial.close();
    const db = new DatabaseSync(f.databasePath);
    try {
      db.prepare(
        "UPDATE lottery_evidence_capture_quiescence_state SET schema_version = 2, participant_manifest_digest = ? WHERE singleton_id = 1",
      ).run("f".repeat(64));
    } finally {
      db.close();
    }
    expect(() => coordinator(f.databasePath)).toThrow(
      "schema v2 migration requires the exact v2 participant manifest",
    );
    const verify = new DatabaseSync(f.databasePath);
    try {
      expect(
        verify
          .prepare(
            "SELECT schema_version, participant_manifest_digest FROM lottery_evidence_capture_quiescence_state WHERE singleton_id = 1",
          )
          .get(),
      ).toEqual({
        schema_version: 2,
        participant_manifest_digest: "f".repeat(64),
      });
      expect(
        verify
          .prepare(
            "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_metadata",
          )
          .get(),
      ).toEqual({ count: 1 });
    } finally {
      verify.close();
      f.cleanup();
    }
  });
  it("allows concurrent operations and reuses the parent's lease for nested participants", async () => {
    const f = fixture();
    const first = coordinator(f.databasePath);
    const second = coordinator(f.databasePath);
    let releaseFirst!: () => void;
    let releaseSecond!: () => void;
    let firstStarted!: () => void;
    let secondStarted!: () => void;
    const firstGate = new Promise<void>((resolveGate) => {
      releaseFirst = resolveGate;
    });
    const secondGate = new Promise<void>((resolveGate) => {
      releaseSecond = resolveGate;
    });
    const firstReady = new Promise<void>((resolveReady) => {
      firstStarted = resolveReady;
    });
    const secondReady = new Promise<void>((resolveReady) => {
      secondStarted = resolveReady;
    });

    try {
      const firstOperation = first.runOperation(
        "lottery-worker.capture",
        async () => {
          const parent = first.getCurrentOperationSnapshot();
          expect(parent).not.toBeNull();
          firstStarted();

          await first.runParticipant("audit.append", async () => {
            const nested = first.getCurrentOperationSnapshot();
            expect(nested?.leaseId).toBe(parent?.leaseId);
            expect(nested?.epoch).toBe(parent?.epoch);
          });

          await first.runOperation("checkpoint.recovery", async () => {
            const nestedOperation = first.getCurrentOperationSnapshot();
            expect(nestedOperation?.leaseId).toBe(parent?.leaseId);
            expect(nestedOperation?.operationKind).toBe(
              "lottery-worker.capture",
            );
          });
          await firstGate;
        },
      );

      await firstReady;
      const secondOperation = second.runOperation(
        "xosomb.capture",
        async () => {
          secondStarted();
          await secondGate;
        },
      );
      await secondReady;

      expect(first.getStatus().activeLeaseCount).toBe(2);
      expect(first.listActiveLeases()).toHaveLength(2);
      releaseFirst();
      releaseSecond();
      await Promise.all([firstOperation, secondOperation]);
      expect(first.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      releaseFirst();
      releaseSecond();
      first.close();
      second.close();
      f.cleanup();
    }
  });

  it("claims a one-participant lease for direct adapter calls and supports synchronous bootstrap scopes", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    try {
      await instance.runParticipant("activation.cas", async () => {
        const snapshot = instance.getCurrentOperationSnapshot();
        expect(snapshot?.operationKind).toBe("direct:activation.cas");
        expect(snapshot?.participantIds).toEqual(["activation.cas"]);
      });
      expect(instance.getStatus().activeLeaseCount).toBe(0);

      const synchronousValue = instance.runSynchronousParticipant(
        "audit.bootstrap",
        () => {
          const outer = instance.getCurrentOperationSnapshot();
          expect(outer?.operationKind).toBe("direct:audit.bootstrap");
          return instance.runSynchronousParticipant(
            "audit.bootstrap",
            () => "schema-ready",
          );
        },
      );
      expect(synchronousValue).toBe("schema-ready");
      expect(instance.getStatus().activeLeaseCount).toBe(0);

      expect(() =>
        instance.runSynchronousParticipant("audit.bootstrap", () =>
          Promise.resolve("not-synchronous"),
        ),
      ).toThrow("Synchronous quiescence participant returned a Promise");
      expect(instance.getStatus()).toMatchObject({
        mode: "RECOVERY_REQUIRED",
        activeLeaseCount: 1,
      });
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("keeps the parent lease until nested async participants settle even when a caller does not await them", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    let releaseNested!: () => void;
    let signalNestedStarted!: () => void;
    const nestedGate = new Promise<void>((resolveGate) => {
      releaseNested = resolveGate;
    });
    const nestedStarted = new Promise<void>((resolveStarted) => {
      signalNestedStarted = resolveStarted;
    });
    let operationCompleted = false;

    try {
      const operation = instance
        .runOperation("xosomb.capture", async () => {
          void instance.runParticipant("audit.append", async () => {
            signalNestedStarted();
            await nestedGate;
          });
          await nestedStarted;
        })
        .then(() => {
          operationCompleted = true;
        });

      await nestedStarted;
      await Promise.resolve();
      expect(operationCompleted).toBe(false);
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 1,
      });

      releaseNested();
      await operation;
      expect(operationCompleted).toBe(true);
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      releaseNested();
      instance.close();
      f.cleanup();
    }
  });

  it("preserves the original error from an awaited nested participant", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    const nestedError = new Error(
      "synthetic_awaited_nested_participant_failure",
    );
    try {
      await expect(
        instance.runOperation("xosomb.capture", async () => {
          await instance.runParticipant("audit.append", async () => {
            throw nestedError;
          });
        }),
      ).rejects.toBe(nestedError);
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("fails the parent operation when a dropped nested participant rejects", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    try {
      await expect(
        instance.runOperation("xosomb.capture", async () => {
          void instance.runParticipant("audit.append", async () => {
            throw new Error("synthetic_nested_participant_failure");
          });
        }),
      ).rejects.toThrow("One or more nested quiescence participants failed");
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("rejects a participant outside the parent scope and rejects a different coordinator instance", async () => {
    const f = fixture();
    const first = coordinator(f.databasePath);
    const second = coordinator(f.databasePath);
    try {
      await first.runOperation("xosomb.capture", async () => {
        await expect(
          first.runParticipant("activation.cas", () => undefined),
        ).rejects.toThrow("not permitted by the active operation lease");
        await expect(
          second.runParticipant("audit.append", () => undefined),
        ).rejects.toThrow("different coordinator instance");
      });
      expect(first.getStatus().activeLeaseCount).toBe(0);
    } finally {
      first.close();
      second.close();
      f.cleanup();
    }
  });

  it("rejects nested operations that exceed the parent participant scope", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    let nestedWorkInvoked = false;

    try {
      await instance.runOperation("xosomb.capture", async () => {
        const parent = instance.getCurrentOperationSnapshot();
        expect(parent?.operationKind).toBe("xosomb.capture");
        expect(parent).not.toBeNull();

        await expect(
          instance.runOperation("lottery-worker.capture", () => {
            nestedWorkInvoked = true;
          }),
        ).rejects.toThrow(
          "Nested quiescence operation exceeds its parent participant scope",
        );

        expect(nestedWorkInvoked).toBe(false);
        expect(instance.getCurrentOperationSnapshot()?.leaseId).toBe(
          parent?.leaseId,
        );
        expect(instance.getStatus()).toMatchObject({
          mode: "OPEN",
          activeLeaseCount: 1,
        });
      });

      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("blocks new admission while FREEZING, drains existing leases, and releases only after a receipt is committed", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    let releaseOperation!: () => void;
    let signalStarted!: () => void;
    const operationGate = new Promise<void>((resolveGate) => {
      releaseOperation = resolveGate;
    });
    const operationStarted = new Promise<void>((resolveStarted) => {
      signalStarted = resolveStarted;
    });

    try {
      const operation = instance.runOperation("xosomb.capture", async () => {
        signalStarted();
        await operationGate;
      });
      await operationStarted;

      const attempt = instance.beginFreeze();
      const pending = await instance.waitForDrain(attempt, 2, 1);
      expect(pending).toMatchObject({
        disposition: "drain-pending",
        activeLeaseCount: 1,
      });
      expect(instance.getStatus()).toMatchObject({
        mode: "FREEZING",
        epoch: attempt.epoch,
      });

      await expect(
        instance.runParticipant("audit.append", () => undefined),
      ).rejects.toThrow("rejects new operations while mode is FREEZING");

      releaseOperation();
      await operation;
      const acquired = await instance.waitForDrain(attempt, 250, 1);
      expect(acquired.disposition).toBe("frozen");
      if (acquired.disposition !== "frozen")
        throw new Error("Expected a frozen result");
      instance.validateFreezeCapability(acquired.capability);
      expect(instance.getStatus()).toMatchObject({
        mode: "FROZEN",
        epoch: attempt.epoch,
        activeLeaseCount: 0,
      });
      await expect(
        instance.runOperation("xosomb.capture", () => undefined),
      ).rejects.toThrow("rejects new operations while mode is FROZEN");

      instance.completeFreeze(acquired.capability, "a".repeat(64));
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });

      const receipts = new DatabaseSync(f.databasePath);
      try {
        const row = receipts
          .prepare(
            "SELECT result, active_lease_count, diagnostic_report_sha256 FROM lottery_evidence_capture_quiescence_freeze_receipts WHERE freeze_id = ?",
          )
          .get(attempt.freezeId) as
          | {
              result: string;
              active_lease_count: number;
              diagnostic_report_sha256: string;
            }
          | undefined;
        expect(row).toEqual({
          result: "completed",
          active_lease_count: 0,
          diagnostic_report_sha256: "a".repeat(64),
        });
      } finally {
        receipts.close();
      }
      expect(() =>
        instance.validateFreezeCapability(acquired.capability),
      ).toThrow("forged, stale, released");
    } finally {
      releaseOperation();
      instance.close();
      f.cleanup();
    }
  });

  it("aborts a pre-diagnostic freeze explicitly without deleting existing operation leases", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    let releaseOperation!: () => void;
    let signalStarted!: () => void;
    const operationGate = new Promise<void>((resolveGate) => {
      releaseOperation = resolveGate;
    });
    const operationStarted = new Promise<void>((resolveStarted) => {
      signalStarted = resolveStarted;
    });

    try {
      const operation = instance.runOperation("xosomb.capture", async () => {
        signalStarted();
        await operationGate;
      });
      await operationStarted;
      const attempt = instance.beginFreeze();
      const pending = await instance.waitForDrain(attempt, 2, 1);
      expect(pending.disposition).toBe("drain-pending");

      instance.abortFreezeBeforeDiagnostic(
        attempt,
        "operator_abort_before_copy",
      );
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 1,
      });
      expect(instance.listActiveLeases()).toHaveLength(1);

      const newOperation = instance.runParticipant(
        "audit.append",
        () => undefined,
      );
      await newOperation;
      expect(instance.getStatus().activeLeaseCount).toBe(1);
      releaseOperation();
      await operation;
      expect(instance.getStatus().activeLeaseCount).toBe(0);
    } finally {
      releaseOperation();
      instance.close();
      f.cleanup();
    }
  });

  it("rejects inherited asynchronous work that starts after the parent lease settles", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    let releaseLateWork!: () => void;
    let signalReady!: () => void;
    let signalSettled!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseLateWork = resolve;
    });
    const ready = new Promise<void>((resolve) => {
      signalReady = resolve;
    });
    const settled = new Promise<void>((resolve) => {
      signalSettled = resolve;
    });
    let mutationCount = 0;
    let lateError: unknown;

    try {
      await instance.runOperation("xosomb.capture", async () => {
        setImmediate(() => {
          signalReady();
          void (async () => {
            await gate;
            try {
              await instance.runParticipant("audit.append", () => {
                mutationCount += 1;
              });
            } catch (error) {
              lateError = error;
            } finally {
              signalSettled();
            }
          })();
        });
      });

      await ready;
      releaseLateWork();
      await settled;

      expect(lateError).toBeInstanceOf(Error);
      expect((lateError as Error).message).toBe(
        "Quiescence operation context has already been released",
      );
      expect(mutationCount).toBe(0);
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      releaseLateWork();
      instance.close();
      f.cleanup();
    }
  });
  it("enforces freeze ownership across independent coordinator processes", async () => {
    const f = fixture();
    const coordinatorModuleUrl = pathToFileURL(
      join(
        process.cwd(),
        "tools",
        "mystic-lottery-evidence-capture",
        "LotteryEvidenceCaptureQuiescenceCoordinator.ts",
      ),
    ).href;
    const ownerScript = String.raw`
      import { createInterface } from "node:readline";
      const { LotteryEvidenceCaptureQuiescenceCoordinator } = await import(process.argv[1]);
      const instance = new LotteryEvidenceCaptureQuiescenceCoordinator({
        databasePath: process.argv[2],
        busyTimeoutMs: 2_000,
      });
      const attempt = instance.beginFreeze();
      process.stdout.write(JSON.stringify({
        event: "ready",
        pid: process.pid,
        attempt,
        status: instance.getStatus(),
      }) + "\n");
      for await (const line of createInterface({ input: process.stdin })) {
        if (line === "drain") break;
      }
      const result = await instance.waitForDrain(attempt, 2_000, 5);
      process.stdout.write(JSON.stringify({
        event: "drained",
        disposition: result.disposition,
        status: instance.getStatus(),
      }) + "\n");
      instance.close();
    `;
    const contenderScript = String.raw`
      const { LotteryEvidenceCaptureQuiescenceCoordinator } = await import(process.argv[1]);
      const instance = new LotteryEvidenceCaptureQuiescenceCoordinator({
        databasePath: process.argv[2],
        busyTimeoutMs: 2_000,
      });
      const before = instance.getStatus();
      let operationError = "";
      let freezeError = "";
      await instance.runOperation("xosomb.capture", () => undefined).catch((error) => {
        operationError = error.message;
      });
      try {
        instance.beginFreeze();
      } catch (error) {
        freezeError = error.message;
      }
      const after = instance.getStatus();
      process.stdout.write(JSON.stringify({
        event: "contender",
        pid: process.pid,
        operationError,
        freezeError,
        before,
        after,
      }) + "\n");
      instance.close();
    `;
    const owner = spawn(
      process.execPath,
      [
        "--import",
        "tsx",
        "--input-type=module",
        "-e",
        ownerScript,
        coordinatorModuleUrl,
        f.databasePath,
      ],
      { stdio: ["pipe", "pipe", "pipe"] },
    );
    const ownerLines = createInterface({ input: owner.stdout });
    const ownerStderr: string[] = [];
    owner.stderr.setEncoding("utf8");
    owner.stderr.on("data", (chunk: string) => ownerStderr.push(chunk));
    const ownerExit = once(owner, "exit");
    let ownerExited = false;
    void ownerExit.then(() => {
      ownerExited = true;
    });
    const ownerReadyPromise = Promise.race([
      once(ownerLines, "line").then(([line]) => String(line)),
      ownerExit.then(([code, signal]) => {
        throw new Error(
          "Owner process exited before ready (code=" +
            code +
            ", signal=" +
            signal +
            "): " +
            ownerStderr.join(""),
        );
      }),
    ]).then(
      (line) =>
        JSON.parse(line) as {
          event: string;
          pid: number;
          attempt: {
            freezeId: string;
            epoch: number;
            ownerInstanceId: string;
            ownerPid: number;
          };
          status: {
            mode: string;
            freezeOwnerInstanceId: string | null;
            freezeOwnerPid: number | null;
          };
        },
    );

    try {
      const ownerReady = await ownerReadyPromise;
      expect(ownerReady.event).toBe("ready");
      expect(ownerReady.attempt.ownerPid).toBe(ownerReady.pid);
      expect(ownerReady.status).toMatchObject({
        mode: "FREEZING",
        freezeOwnerInstanceId: ownerReady.attempt.ownerInstanceId,
        freezeOwnerPid: ownerReady.pid,
      });

      const contender = spawn(
        process.execPath,
        [
          "--import",
          "tsx",
          "--input-type=module",
          "-e",
          contenderScript,
          coordinatorModuleUrl,
          f.databasePath,
        ],
        { stdio: ["ignore", "pipe", "pipe"] },
      );
      const contenderLines = createInterface({ input: contender.stdout });
      const contenderStderr: string[] = [];
      contender.stderr.setEncoding("utf8");
      contender.stderr.on("data", (chunk: string) =>
        contenderStderr.push(chunk),
      );
      const contenderExit = once(contender, "exit");
      const contenderResultPromise = Promise.race([
        once(contenderLines, "line").then(([line]) => String(line)),
        contenderExit.then(([code, signal]) => {
          throw new Error(
            "Contender process exited before result (code=" +
              code +
              ", signal=" +
              signal +
              "): " +
              contenderStderr.join(""),
          );
        }),
      ]).then(
        (line) =>
          JSON.parse(line) as {
            event: string;
            pid: number;
            operationError: string;
            freezeError: string;
            before: {
              mode: string;
              freezeOwnerInstanceId: string | null;
              freezeOwnerPid: number | null;
            };
            after: {
              mode: string;
              freezeOwnerInstanceId: string | null;
              freezeOwnerPid: number | null;
            };
          },
      );
      const contenderResult = await contenderResultPromise;
      const [contenderCode, contenderSignal] = (await contenderExit) as [
        number | null,
        NodeJS.Signals | null,
      ];
      expect(contenderCode).toBe(0);
      expect(contenderSignal).toBeNull();
      expect(contenderResult.event).toBe("contender");
      expect(contenderResult.pid).not.toBe(ownerReady.pid);
      expect(contenderResult.operationError).toContain(
        "rejects new operations while mode is FREEZING",
      );
      expect(contenderResult.freezeError).toContain(
        "Quiescence freeze requires OPEN mode; current mode is FREEZING",
      );
      expect(contenderResult.before).toMatchObject({
        mode: "FREEZING",
        freezeOwnerInstanceId: ownerReady.attempt.ownerInstanceId,
        freezeOwnerPid: ownerReady.pid,
      });
      expect(contenderResult.after).toMatchObject({
        mode: "FREEZING",
        freezeOwnerInstanceId: ownerReady.attempt.ownerInstanceId,
        freezeOwnerPid: ownerReady.pid,
      });

      owner.stdin.write("drain\n");
      owner.stdin.end();
      const drained = await Promise.race([
        once(ownerLines, "line").then(([line]) => String(line)),
        ownerExit.then(([code, signal]) => {
          throw new Error(
            "Owner process exited before drain result (code=" +
              code +
              ", signal=" +
              signal +
              "): " +
              ownerStderr.join(""),
          );
        }),
      ]).then(
        (line) =>
          JSON.parse(line) as {
            event: string;
            disposition: string;
            status: {
              mode: string;
              epoch: number;
              freezeOwnerPid: number;
              activeLeaseCount: number;
            };
          },
      );
      expect(drained).toMatchObject({
        event: "drained",
        disposition: "frozen",
        status: {
          mode: "FROZEN",
          epoch: ownerReady.attempt.epoch,
          freezeOwnerPid: ownerReady.pid,
          activeLeaseCount: 0,
        },
      });
      const [ownerCode, ownerSignal] = (await ownerExit) as [
        number | null,
        NodeJS.Signals | null,
      ];
      expect(ownerCode).toBe(0);
      expect(ownerSignal).toBeNull();
    } finally {
      ownerLines.close();
      if (!ownerExited) {
        owner.kill();
        await ownerExit;
      }
      f.cleanup();
    }
  }, 15_000);

  it("does not auto-expire a persisted lease row after coordinator restart", async () => {
    const f = fixture();
    const initial = coordinator(f.databasePath);
    const manifestDigest = initial.participantManifestDigest;
    initial.close();

    const childScript = String.raw`
      const { DatabaseSync } = require("node:sqlite");
      const db = new DatabaseSync(process.argv[1]);
      db.prepare(
        "INSERT INTO lottery_evidence_capture_quiescence_operation_leases (" +
        "lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, " +
        "owner_host, owner_pid, owner_instance_id, acquired_at" +
        ") VALUES (?, 0, ?, ?, ?, ?, ?, ?, ?)"
      ).run(
        "stale-lease-from-crashed-process",
        "xosomb.capture",
        JSON.stringify(["capture.xosomb.direct"]),
        process.argv[2],
        "synthetic-host",
        9191,
        "crashed-process-instance",
        "2026-12-06T00:00:00.000Z"
      );
      db.close();
      process.stdout.write("lease-row-persisted\\n");
    `;
    const child = spawn(
      process.execPath,
      ["-e", childScript, f.databasePath, manifestDigest],
      {
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    const [childCode, childSignal] = (await once(child, "exit")) as [
      number | null,
      NodeJS.Signals | null,
    ];
    expect(childCode).toBe(0);
    expect(childSignal).toBeNull();

    const restarted = coordinator(f.databasePath);
    try {
      expect(restarted.getStatus()).toMatchObject({
        mode: "OPEN",
        epoch: 0,
        activeLeaseCount: 1,
      });
      expect(restarted.listActiveLeases()[0]).toMatchObject({
        leaseId: "stale-lease-from-crashed-process",
        ownerPid: 9191,
        ownerInstanceId: "crashed-process-instance",
      });

      const freeze = await restarted.acquireFreeze(2, 1);
      expect(freeze).toMatchObject({
        disposition: "drain-pending",
        activeLeaseCount: 1,
      });
      expect(restarted.getStatus().mode).toBe("FREEZING");
      await expect(
        restarted.runParticipant("audit.append", () => undefined),
      ).rejects.toThrow("rejects new operations while mode is FREEZING");
    } finally {
      restarted.close();
      f.cleanup();
    }
  });

  it("rejects forged and cross-instance freeze capabilities and stays blocked after diagnostic failure", async () => {
    const f = fixture();
    const first = coordinator(f.databasePath);
    const second = coordinator(f.databasePath);
    try {
      const result = await first.acquireFreeze(100, 1);
      expect(result.disposition).toBe("frozen");
      if (result.disposition !== "frozen")
        throw new Error("Expected a frozen result");
      const forged = Object.freeze({ ...result.capability });
      expect(() => first.validateFreezeCapability(forged)).toThrow(
        "forged, stale, released or owned by another coordinator",
      );
      expect(() => second.validateFreezeCapability(result.capability)).toThrow(
        "forged, stale, released or owned by another coordinator",
      );

      first.failFreeze(result.capability, "diagnostic_verification_failed");
      expect(first.getStatus()).toMatchObject({
        mode: "RECOVERY_REQUIRED",
        lastErrorCode: "diagnostic_verification_failed",
      });
      expect(() => first.validateFreezeCapability(result.capability)).toThrow();
      await expect(
        first.runOperation("xosomb.capture", () => undefined),
      ).rejects.toThrow(
        "rejects new operations while mode is RECOVERY_REQUIRED",
      );
    } finally {
      first.close();
      second.close();
      f.cleanup();
    }
  });

  it("reconciles one abandoned lease only with an exact trusted Ed25519 attestation and remains RECOVERY_REQUIRED", async () => {
    const f = fixture();
    const keyPair = generateKeyPairSync("ed25519");
    const publicKeyPem = keyPair.publicKey
      .export({ type: "spki", format: "pem" })
      .toString();
    const instance = coordinator(f.databasePath, [
      {
        authorityId: "test-host-supervisor",
        publicKeyPem,
      },
    ]);
    try {
      insertSyntheticStaleLease(
        f.databasePath,
        instance.participantManifestDigest,
      );
      const attempt = instance.beginFreeze();
      const pending = await instance.waitForDrain(attempt, 2, 1);
      expect(pending).toMatchObject({
        disposition: "drain-pending",
        activeLeaseCount: 1,
      });

      const recovery = instance.beginOwnerTerminationReconciliation(attempt);
      expect(recovery).toMatchObject({
        disposition: "recovery-required",
        freezeId: attempt.freezeId,
        epoch: attempt.epoch,
        activeLeaseCount: 1,
      });
      expect(instance.getStatus()).toMatchObject({
        mode: "RECOVERY_REQUIRED",
        lastErrorCode: "stale_owner_reconciliation_required",
        activeLeaseCount: 1,
      });

      const lease = instance.listActiveLeases()[0];
      const attestation = signedOwnerTerminationAttestation(
        lease,
        { freezeId: recovery.freezeId, epoch: recovery.epoch },
        keyPair.privateKey,
      );
      const receipt = instance.reconcileAbandonedLease(attestation);
      expect(receipt).toMatchObject({
        freezeId: recovery.freezeId,
        epoch: recovery.epoch,
        lease: {
          leaseId: lease.leaseId,
          ownerInstanceId: lease.ownerInstanceId,
        },
        authorityId: "test-host-supervisor",
        authorityPublicKeySha256: createHash("sha256")
          .update(keyPair.publicKey.export({ type: "spki", format: "der" }))
          .digest("hex"),
        evidenceReference: "incident:host-supervisor/termination-001",
        evidenceSha256: "b".repeat(64),
      });
      expect(instance.listActiveLeases()).toHaveLength(0);
      expect(instance.listOwnerTerminationReconciliationReceipts()).toEqual([
        receipt,
      ]);
      expect(instance.getStatus()).toMatchObject({
        mode: "RECOVERY_REQUIRED",
        lastErrorCode: "stale_owner_reconciliation_required",
        activeLeaseCount: 0,
      });
      await expect(
        instance.runParticipant("audit.append", () => undefined),
      ).rejects.toThrow(
        "rejects new operations while mode is RECOVERY_REQUIRED",
      );

      const receiptDb = new DatabaseSync(f.databasePath);
      try {
        expect(() =>
          receiptDb
            .prepare(
              "UPDATE lottery_evidence_capture_quiescence_owner_termination_receipts SET authority_id = 'forged'",
            )
            .run(),
        ).toThrow("append-only");
        expect(() =>
          receiptDb
            .prepare(
              "DELETE FROM lottery_evidence_capture_quiescence_owner_termination_receipts",
            )
            .run(),
        ).toThrow("append-only");
      } finally {
        receiptDb.close();
      }
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("rejects untrusted or forged termination attestations without deleting the stale lease", async () => {
    const f = fixture();
    const trustedPair = generateKeyPairSync("ed25519");
    const untrustedPair = generateKeyPairSync("ed25519");
    const trustedPublicKeyPem = trustedPair.publicKey
      .export({ type: "spki", format: "pem" })
      .toString();
    const instance = coordinator(f.databasePath, [
      {
        authorityId: "test-host-supervisor",
        publicKeyPem: trustedPublicKeyPem,
      },
    ]);
    try {
      insertSyntheticStaleLease(
        f.databasePath,
        instance.participantManifestDigest,
      );
      const attempt = instance.beginFreeze();
      const pending = await instance.waitForDrain(attempt, 2, 1);
      expect(pending.disposition).toBe("drain-pending");
      const recovery = instance.beginOwnerTerminationReconciliation(attempt);
      const lease = instance.listActiveLeases()[0];

      const forged = signedOwnerTerminationAttestation(
        lease,
        { freezeId: recovery.freezeId, epoch: recovery.epoch },
        untrustedPair.privateKey,
      );
      await expect(
        Promise.resolve().then(() => instance.reconcileAbandonedLease(forged)),
      ).rejects.toThrow("signature verification failed");
      expect(instance.listActiveLeases()).toHaveLength(1);
      expect(
        instance.listOwnerTerminationReconciliationReceipts(),
      ).toHaveLength(0);

      const untrustedCoordinator = coordinator(f.databasePath);
      try {
        const correctlySigned = signedOwnerTerminationAttestation(
          lease,
          { freezeId: recovery.freezeId, epoch: recovery.epoch },
          trustedPair.privateKey,
        );
        expect(() =>
          untrustedCoordinator.reconcileAbandonedLease(correctlySigned),
        ).toThrow("authority is not trusted");
        expect(untrustedCoordinator.listActiveLeases()).toHaveLength(1);
      } finally {
        untrustedCoordinator.close();
      }

      const valid = signedOwnerTerminationAttestation(
        lease,
        { freezeId: recovery.freezeId, epoch: recovery.epoch },
        trustedPair.privateKey,
      );
      const wrongEpoch = signedOwnerTerminationAttestation(
        { ...lease, epoch: recovery.epoch },
        { freezeId: recovery.freezeId, epoch: recovery.epoch },
        trustedPair.privateKey,
      );
      expect(() => instance.reconcileAbandonedLease(wrongEpoch)).toThrow(
        "lease epoch is not older than its freeze epoch",
      );
      expect(() =>
        instance.reconcileAbandonedLease({
          ...valid,
          payload: {
            ...valid.payload,
            lease: { ...valid.payload.lease, ownerPid: 9192 },
          },
        }),
      ).toThrow("signature verification failed");
      expect(instance.listActiveLeases()).toHaveLength(1);
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("rejects owner-termination evidence verified before the freeze began", async () => {
    const f = fixture();
    const keyPair = generateKeyPairSync("ed25519");
    const publicKeyPem = keyPair.publicKey
      .export({ type: "spki", format: "pem" })
      .toString();
    const instance = coordinator(f.databasePath, [
      {
        authorityId: "test-host-supervisor",
        publicKeyPem,
      },
    ]);
    try {
      insertSyntheticStaleLease(
        f.databasePath,
        instance.participantManifestDigest,
      );
      const earlierEvidenceTime = new Date(Date.now() - 60_000).toISOString();
      const attempt = instance.beginFreeze();
      const pending = await instance.waitForDrain(attempt, 2, 1);
      expect(pending.disposition).toBe("drain-pending");
      const recovery = instance.beginOwnerTerminationReconciliation(attempt);
      const lease = instance.listActiveLeases()[0];
      const attestation = signedOwnerTerminationAttestation(
        lease,
        { freezeId: recovery.freezeId, epoch: recovery.epoch },
        keyPair.privateKey,
        earlierEvidenceTime,
      );

      expect(() => instance.reconcileAbandonedLease(attestation)).toThrow(
        "post-freeze evidence time",
      );
      expect(instance.listActiveLeases()).toHaveLength(1);
      expect(
        instance.listOwnerTerminationReconciliationReceipts(),
      ).toHaveLength(0);
      expect(instance.getStatus().mode).toBe("RECOVERY_REQUIRED");
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("does not enter owner reconciliation after all leases have drained", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    try {
      const attempt = instance.beginFreeze();
      const result = await instance.waitForDrain(attempt, 100, 1);
      expect(result.disposition).toBe("frozen");
      if (result.disposition !== "frozen")
        throw new Error("Expected a frozen result");
      expect(() =>
        instance.beginOwnerTerminationReconciliation(attempt),
      ).toThrow("forged, stale or owned by a different coordinator");
      expect(instance.getStatus().mode).toBe("FROZEN");
    } finally {
      instance.close();
      f.cleanup();
    }
  });

  it("preserves a callback that throws undefined while still releasing its lease", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    try {
      await expect(
        instance.runOperation("xosomb.capture", () => {
          throw undefined;
        }),
      ).rejects.toBeUndefined();
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      instance.close();
      f.cleanup();
    }
  });
  it("keeps nested recovery archive append inside the orchestrator's single lease", async () => {
    const f = fixture();
    const instance = coordinator(f.databasePath);
    try {
      await instance.runOperation("recovery.orchestrator", async () => {
        const parent = instance.getCurrentOperationSnapshot();
        expect(parent).not.toBeNull();
        await instance.runOperation("recovery.restore", async () => {
          const nested = instance.getCurrentOperationSnapshot();
          expect(nested?.leaseId).toBe(parent?.leaseId);
          await instance.runParticipant("archive.restore", async () => {
            const restore = instance.getCurrentOperationSnapshot();
            expect(restore?.leaseId).toBe(parent?.leaseId);
            await instance.runParticipant("archive.append", () => {
              const append = instance.getCurrentOperationSnapshot();
              expect(append?.leaseId).toBe(parent?.leaseId);
              expect(append?.epoch).toBe(parent?.epoch);
            });
          });
        });
      });
      expect(instance.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      instance.close();
      f.cleanup();
    }
  });
});
