import { DatabaseSync } from "node:sqlite";
import { spawn } from "node:child_process";
import { once } from "node:events";
import {
  existsSync,
  linkSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, sep } from "node:path";
import { describe, expect, it } from "vitest";
import type { LotteryEvidenceCaptureManifest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";

const digest = "a".repeat(64);
const contentHash = "sha256:" + digest;
const storageKey = "sha256/aa/" + digest;
const manifest: LotteryEvidenceCaptureManifest = {
  schemaVersion: 1,
  captureId: "attempt-001",
  requestId: "request-001",
  sourceId: "source-001",
  sourceRecordId: "sha256-" + digest,
  publisherId: "publisher-001",
  declaredAuthority: "official_issuer",
  requestedUrl: "https://lottery.example.vn/rules.pdf",
  finalUrl: "https://lottery.example.vn/rules.pdf",
  redirectChain: [],
  capturedAt: "2026-11-26T03:00:00.000Z",
  httpStatus: 200,
  mediaType: "application/pdf",
  contentLengthBytes: 128,
  contentHash,
  captureWorkerVersion: "worker-1",
  capturePolicyVersion: "policy-1",
  reviewStatus: "pending_review",
};

function fixture() {
  const directory = mkdtempSync(join(tmpdir(), "mystic-evidence-ledger-"));
  const databasePath = join(directory, "attempts.sqlite");
  const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
  const cleanup = () => {
    host.close();
    rmSync(directory, { recursive: true, force: true });
  };
  return { databasePath, dependency: host.dependency, host, cleanup };
}

function reservation(overrides: Record<string, unknown> = {}) {
  return {
    captureAttemptId: "attempt-001",
    requestId: "request-001",
    requestFingerprint: "sha256:" + "b".repeat(64),
    reservedAt: "2026-11-26T03:00:00.000Z",
    leaseOwner: "worker-a",
    leaseToken: "lease-a",
    leaseExpiresAt: "2026-11-26T03:01:00.000Z",
    ...overrides,
  };
}

describe("SqliteLotteryEvidenceCaptureAttemptLedger", () => {
  it("rejects pre-existing empty, invalid-header, and incompatible databases without rewriting them", () => {
    const f = fixture();
    try {
      for (const bytes of [
        Buffer.alloc(0),
        Buffer.from("not a SQLite database"),
      ]) {
        writeFileSync(f.databasePath, bytes);
        expect(
          () =>
            new SqliteLotteryEvidenceCaptureAttemptLedger(
              f.databasePath,
              f.dependency,
            ),
        ).toThrow("empty or has an invalid SQLite header");
        expect(readFileSync(f.databasePath)).toEqual(bytes);
        rmSync(f.databasePath);
      }
      const incompatible = new DatabaseSync(f.databasePath);
      incompatible.exec(
        "CREATE TABLE lottery_evidence_capture_attempts (wrong TEXT)",
      );
      incompatible.close();
      const before = readFileSync(f.databasePath);
      expect(
        () =>
          new SqliteLotteryEvidenceCaptureAttemptLedger(
            f.databasePath,
            f.dependency,
          ),
      ).toThrow(/incompatible existing SQLite schema/);
      expect(readFileSync(f.databasePath)).toEqual(before);
      const verify = new DatabaseSync(f.databasePath);
      try {
        expect(
          verify
            .prepare(
              "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'lottery_evidence_capture_attempts'",
            )
            .get(),
        ).toBeTruthy();
        expect(
          verify
            .prepare("PRAGMA table_info(lottery_evidence_capture_attempts)")
            .all(),
        ).toEqual(
          expect.arrayContaining([expect.objectContaining({ name: "wrong" })]),
        );
      } finally {
        verify.close();
      }
    } finally {
      f.cleanup();
    }
  });
  it("rejects missing, forged, and closed coordinator dependencies before opening the evidence database", () => {
    const f = fixture();
    const rejectedPath = join(f.databasePath, "must-not-be-created.sqlite");
    try {
      expect(
        () =>
          new SqliteLotteryEvidenceCaptureAttemptLedger(
            rejectedPath,
            undefined as never,
          ),
      ).toThrow("canonical quiescence coordinator dependency is required");
      expect(existsSync(rejectedPath)).toBe(false);

      const forgedDependency = Object.freeze({
        ...f.dependency,
        coordinatorId: "forged-coordinator-id",
      });
      expect(
        () =>
          new SqliteLotteryEvidenceCaptureAttemptLedger(
            rejectedPath,
            forgedDependency,
          ),
      ).toThrow("was not issued by the canonical host bootstrap");
      expect(existsSync(rejectedPath)).toBe(false);

      f.host.close();
      expect(
        () =>
          new SqliteLotteryEvidenceCaptureAttemptLedger(
            rejectedPath,
            f.dependency,
          ),
      ).toThrow(
        "Canonical quiescence coordinator host is no longer registered",
      );
      expect(existsSync(rejectedPath)).toBe(false);
    } finally {
      f.cleanup();
    }
  });
  it("rejects the coordinator database path before creating attempt schema", () => {
    const f = fixture();
    const coordinatorPath = f.dependency.databasePath;
    const equivalentPath =
      dirname(coordinatorPath) +
      sep +
      "nested" +
      sep +
      ".." +
      sep +
      basename(coordinatorPath);
    const hardLinkPath = join(
      dirname(coordinatorPath),
      "quiescence-hardlink.sqlite",
    );

    try {
      linkSync(coordinatorPath, hardLinkPath);
      for (const databasePath of [
        coordinatorPath,
        equivalentPath,
        hardLinkPath,
      ]) {
        expect(
          () =>
            new SqliteLotteryEvidenceCaptureAttemptLedger(
              databasePath,
              f.dependency,
            ),
        ).toThrow(
          "Evidence capture attempt ledger and quiescence coordinator require distinct database paths",
        );
      }

      const database = new DatabaseSync(coordinatorPath);
      try {
        const table = database
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
          )
          .get("lottery_evidence_capture_attempts");
        expect(table).toBeUndefined();
      } finally {
        database.close();
      }
    } finally {
      f.cleanup();
    }
  });

  it("blocks attempt writes while the canonical coordinator is freezing", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    const freezeAttempt = f.host.dependency.coordinator.beginFreeze();
    try {
      await expect(ledger.reserve(reservation())).rejects.toThrow();
      expect(await ledger.get("attempt-001")).toBeNull();
      f.host.dependency.coordinator.abortFreezeBeforeDiagnostic(
        freezeAttempt,
        "test_freeze_abort",
      );
      const acquired = await ledger.reserve(reservation());
      expect(acquired.disposition).toBe("acquired");
    } finally {
      ledger.close();
      f.cleanup();
    }
  });

  it("allows exactly one concurrent claimant across independent connections", async () => {
    const f = fixture();
    const first = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    const second = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    try {
      const results = await Promise.all([
        first.reserve(reservation()),
        second.reserve(
          reservation({ leaseOwner: "worker-b", leaseToken: "lease-b" }),
        ),
      ]);
      expect(
        results.filter((result) => result.disposition === "acquired"),
      ).toHaveLength(1);
      expect(
        results.filter((result) => result.disposition === "in_progress"),
      ).toHaveLength(1);
      expect(await first.get("attempt-001")).toMatchObject({
        status: "reserved",
        revision: 1,
      });
    } finally {
      first.close();
      second.close();
      f.cleanup();
    }
  });

  it("serializes a competing claim held by an independent Node process", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    const childScript = String.raw`
      const { DatabaseSync } = require("node:sqlite");
      const db = new DatabaseSync(process.argv[1]);
      db.exec("BEGIN IMMEDIATE");
      db.prepare(
        "INSERT INTO lottery_evidence_capture_attempts (" +
        "capture_attempt_id, request_id, request_fingerprint, status, revision, " +
        "reserved_at, lease_owner, lease_token, lease_expires_at" +
        ") VALUES (?, ?, ?, 'reserved', 1, ?, ?, ?, ?)"
      ).run(
        "attempt-001",
        "request-001",
        "sha256:" + "b".repeat(64),
        "2026-11-26T03:00:00.000Z",
        "worker-process-a",
        "lease-process-a",
        "2026-11-26T03:01:00.000Z"
      );
      process.stdout.write("write-lock-held\\n");
      setTimeout(() => {
        db.exec("COMMIT");
        db.close();
      }, 150);
    `;
    const child = spawn(process.execPath, ["-e", childScript, f.databasePath], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    const childExit = once(child, "exit");
    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    try {
      await new Promise<void>((resolve, reject) => {
        let stdout = "";
        child.stdout.setEncoding("utf8");
        child.stdout.on("data", (chunk) => {
          stdout += chunk;
          if (stdout.includes("write-lock-held")) resolve();
        });
        child.once("error", reject);
        child.once("exit", (code) => {
          if (code !== 0)
            reject(
              new Error(
                "SQLite lock-holder process exited " + code + ": " + stderr,
              ),
            );
        });
      });

      const competingClaim = await ledger.reserve(
        reservation({
          reservedAt: "2026-11-26T03:00:01.000Z",
          leaseOwner: "worker-process-b",
          leaseToken: "lease-process-b",
        }),
      );
      expect(competingClaim.disposition).toBe("in_progress");
      expect(competingClaim.record.leaseOwner).toBe("worker-process-a");
      await childExit;
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill();
      ledger.close();
      f.cleanup();
    }
  });

  it("reclaims an expired lease and fences out the stale worker", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    try {
      await ledger.reserve(reservation());
      const reclaimed = await ledger.reserve(
        reservation({
          reservedAt: "2026-11-26T03:02:00.000Z",
          leaseOwner: "worker-b",
          leaseToken: "lease-b",
          leaseExpiresAt: "2026-11-26T03:03:00.000Z",
        }),
      );
      expect(reclaimed.disposition).toBe("acquired");
      expect(reclaimed.record.revision).toBe(2);
      const staleWrite = await ledger.markStored({
        captureAttemptId: "attempt-001",
        expectedRevision: 1,
        leaseToken: "lease-a",
        contentHash,
        storageKey,
        manifest,
        storedAt: "2026-11-26T03:02:10.000Z",
      });
      expect(staleWrite.disposition).toBe("conflict");
      expect(staleWrite.record.status).toBe("reserved");
    } finally {
      ledger.close();
      f.cleanup();
    }
  });

  it("fences a stale worker from auditing a stored attempt after lease takeover", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    try {
      await ledger.reserve(reservation());
      const stored = await ledger.markStored({
        captureAttemptId: "attempt-001",
        expectedRevision: 1,
        leaseToken: "lease-a",
        contentHash,
        storageKey,
        manifest,
        storedAt: "2026-11-26T03:00:10.000Z",
      });
      expect(stored.disposition).toBe("advanced");

      const takeover = await ledger.reserve(
        reservation({
          reservedAt: "2026-11-26T03:02:00.000Z",
          leaseOwner: "worker-b",
          leaseToken: "lease-b",
          leaseExpiresAt: "2026-11-26T03:03:00.000Z",
        }),
      );
      expect(takeover.disposition).toBe("acquired");
      expect(takeover.record).toMatchObject({
        status: "stored",
        revision: 3,
        leaseToken: "lease-b",
      });

      const staleAudit = await ledger.markAudited({
        captureAttemptId: "attempt-001",
        expectedRevision: 2,
        leaseToken: "lease-a",
        auditedAt: "2026-11-26T03:02:10.000Z",
      });
      expect(staleAudit.disposition).toBe("conflict");
      expect(staleAudit.record).toMatchObject({
        status: "stored",
        revision: 3,
        leaseToken: "lease-b",
      });

      const currentAudit = await ledger.markAudited({
        captureAttemptId: "attempt-001",
        expectedRevision: 3,
        leaseToken: "lease-b",
        auditedAt: "2026-11-26T03:02:20.000Z",
      });
      expect(currentAudit.disposition).toBe("advanced");
      expect(currentAudit.record).toMatchObject({
        status: "audited",
        revision: 4,
      });
    } finally {
      ledger.close();
      f.cleanup();
    }
  });

  it("persists the full manifest atomically with stored state and permits audit completion", async () => {
    const f = fixture();
    const first = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    try {
      await first.reserve(reservation());
      const stored = await first.markStored({
        captureAttemptId: "attempt-001",
        expectedRevision: 1,
        leaseToken: "lease-a",
        contentHash,
        storageKey,
        manifest,
        storedAt: "2026-11-26T03:00:10.000Z",
      });
      expect(stored.disposition).toBe("advanced");
      first.close();

      const restarted = new SqliteLotteryEvidenceCaptureAttemptLedger(
        f.databasePath,
        f.dependency,
      );
      try {
        expect(await restarted.get("attempt-001")).toMatchObject({
          status: "stored",
          revision: 2,
          manifest,
          contentHash,
          storageKey,
        });
        const audited = await restarted.markAudited({
          captureAttemptId: "attempt-001",
          expectedRevision: 2,
          leaseToken: "lease-a",
          auditedAt: "2026-11-26T03:00:20.000Z",
        });
        expect(audited.disposition).toBe("advanced");
        expect(audited.record).toMatchObject({
          status: "audited",
          revision: 3,
        });
      } finally {
        restarted.close();
      }
    } finally {
      // close() is idempotent, including after the simulated restart.
      first.close();
      f.cleanup();
    }
  });

  it("treats only identical stored and audited transition payloads as idempotent", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    try {
      await ledger.reserve(reservation());
      const storedInput = {
        captureAttemptId: "attempt-001",
        expectedRevision: 1,
        leaseToken: "lease-a",
        contentHash,
        storageKey,
        manifest,
        storedAt: "2026-11-26T03:00:10.000Z",
      };
      expect((await ledger.markStored(storedInput)).disposition).toBe(
        "advanced",
      );
      expect((await ledger.markStored(storedInput)).disposition).toBe(
        "already_applied",
      );
      expect(
        (
          await ledger.markStored({
            ...storedInput,
            storedAt: "2026-11-26T03:00:11.000Z",
          })
        ).disposition,
      ).toBe("conflict");

      const auditedInput = {
        captureAttemptId: "attempt-001",
        expectedRevision: 2,
        leaseToken: "lease-a",
        auditedAt: "2026-11-26T03:00:20.000Z",
      };
      expect((await ledger.markAudited(auditedInput)).disposition).toBe(
        "advanced",
      );
      expect((await ledger.markAudited(auditedInput)).disposition).toBe(
        "already_applied",
      );
      expect(
        (
          await ledger.markAudited({
            ...auditedInput,
            auditedAt: "2026-11-26T03:00:21.000Z",
          })
        ).disposition,
      ).toBe("conflict");
    } finally {
      ledger.close();
      f.cleanup();
    }
  });

  it("recovers a committed stored attempt after the owning process exits abruptly", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    const childScript = [
      'const { DatabaseSync } = require("node:sqlite");',
      "const db = new DatabaseSync(process.argv[1]);",
      "const manifest = JSON.parse(process.argv[2]);",
      'db.exec("BEGIN IMMEDIATE");',
      'db.prepare("INSERT INTO lottery_evidence_capture_attempts (capture_attempt_id, request_id, request_fingerprint, status, revision, reserved_at, manifest_json, content_hash, storage_key, stored_at, lease_owner, lease_token, lease_expires_at) VALUES (?, ?, ?, \'stored\', 2, ?, ?, ?, ?, ?, ?, ?, ?)").run("attempt-001", "request-001", "sha256:" + "b".repeat(64), "2026-11-26T03:00:00.000Z", JSON.stringify(manifest), "sha256:" + "a".repeat(64), "sha256/aa/" + "a".repeat(64), "2026-11-26T03:00:10.000Z", "worker-that-will-crash", "lease-before-crash", "2026-11-26T03:01:00.000Z");',
      'db.exec("COMMIT");',
      "process.exit(0);",
    ].join("\n");
    const child = spawn(
      process.execPath,
      ["-e", childScript, f.databasePath, JSON.stringify(manifest)],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    try {
      const [code] = (await once(child, "exit")) as [
        number | null,
        NodeJS.Signals | null,
      ];
      expect(code, stderr).toBe(0);
      expect(await ledger.get("attempt-001")).toMatchObject({
        status: "stored",
        revision: 2,
        manifest,
        contentHash,
        storageKey,
        leaseToken: "lease-before-crash",
      });
      const takeover = await ledger.reserve(
        reservation({
          reservedAt: "2026-11-26T03:02:00.000Z",
          leaseOwner: "recovery-worker",
          leaseToken: "recovery-lease",
          leaseExpiresAt: "2026-11-26T03:03:00.000Z",
        }),
      );
      expect(takeover.disposition).toBe("acquired");
      expect(takeover.record).toMatchObject({
        status: "stored",
        revision: 3,
        manifest,
        contentHash,
        storageKey,
        leaseToken: "recovery-lease",
      });
      const audited = await ledger.markAudited({
        captureAttemptId: "attempt-001",
        expectedRevision: 3,
        leaseToken: "recovery-lease",
        auditedAt: "2026-11-26T03:02:10.000Z",
      });
      expect(audited.disposition).toBe("advanced");
      expect(audited.record).toMatchObject({ status: "audited", revision: 4 });
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill();
      ledger.close();
      f.cleanup();
    }
  });

  it("lists attempt records in stable capture-attempt order for read-only reconciliation", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    try {
      await ledger.reserve(reservation({ captureAttemptId: "attempt-z" }));
      await ledger.reserve(
        reservation({ captureAttemptId: "attempt-a", requestId: "request-a" }),
      );
      const records = await ledger.listAll();
      expect(records.map((record) => record.captureAttemptId)).toEqual([
        "attempt-a",
        "attempt-z",
      ]);
      expect(records.every((record) => record.status === "reserved")).toBe(
        true,
      );
    } finally {
      ledger.close();
      f.cleanup();
    }
  });

  it("rejects attempt-ID reuse with a different request fingerprint", async () => {
    const f = fixture();
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      f.databasePath,
      f.dependency,
    );
    try {
      await ledger.reserve(reservation());
      const conflict = await ledger.reserve(
        reservation({
          requestFingerprint: "sha256:" + "c".repeat(64),
          reservedAt: "2026-11-26T03:00:01.000Z",
          leaseOwner: "worker-b",
          leaseToken: "lease-b",
        }),
      );
      expect(conflict.disposition).toBe("conflict");
    } finally {
      ledger.close();
      f.cleanup();
    }
  });
});
