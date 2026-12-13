import { generateKeyPairSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { existsSync, linkSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, sep } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import { SqliteLotteryEvidenceCapturePreparedAnchorStore } from "./SqliteLotteryEvidenceCapturePreparedAnchorStore.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

function preparedAnchor(issuedAt = "2026-12-05T00:00:00.000Z") {
  const keys = generateKeyPairSync("ed25519");
  const statement =
    createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      privateKey: keys.privateKey,
      statement: {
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
        issuedAt,
        keyId: "anchor-store-test-key",
        keyVersion: 1,
      },
    });
  return {
    expectedPreviousSequence: 0,
    expectedPreviousDigest: null,
    canonicalStatement:
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        statement,
      ),
  };
}

describe("SqliteLotteryEvidenceCapturePreparedAnchorStore", () => {
  it("preserves exact prepared bytes across close and reopen", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-prepared-anchor-"));
    const path = join(directory, "prepared.sqlite");
    const prepared = preparedAnchor();
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(directory, "quiescence.sqlite"),
    });
    const first = new SqliteLotteryEvidenceCapturePreparedAnchorStore(
      path,
      host.dependency,
    );
    try {
      await first.persistPrepared(prepared);
      await first.persistPrepared(prepared);
      expect(await first.readPrepared()).toEqual(prepared);
    } finally {
      first.close();
    }

    const restarted = new SqliteLotteryEvidenceCapturePreparedAnchorStore(
      path,
      host.dependency,
    );
    try {
      expect(await restarted.readPrepared()).toEqual(prepared);
      await restarted.clearPrepared(prepared.canonicalStatement);
      expect(await restarted.readPrepared()).toBeNull();
    } finally {
      restarted.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects conflicting prepared bytes and a mismatched clear", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-prepared-anchor-conflict-"),
    );
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(directory, "quiescence.sqlite"),
    });
    const store = new SqliteLotteryEvidenceCapturePreparedAnchorStore(
      join(directory, "prepared.sqlite"),
      host.dependency,
    );
    const prepared = preparedAnchor();
    try {
      await store.persistPrepared(prepared);
      await expect(
        store.persistPrepared(preparedAnchor("2026-12-05T00:01:00.000Z")),
      ).rejects.toThrow("A different prepared anchor is already persisted");
      await expect(store.clearPrepared("different-bytes")).rejects.toThrow(
        "Prepared anchor clear does not match the persisted statement",
      );
      expect(await store.readPrepared()).toEqual(prepared);
    } finally {
      store.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("blocks prepared-anchor writes while the canonical coordinator is freezing", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-prepared-anchor-freeze-"),
    );
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(directory, "quiescence.sqlite"),
    });
    const store = new SqliteLotteryEvidenceCapturePreparedAnchorStore(
      join(directory, "prepared.sqlite"),
      host.dependency,
    );
    const prepared = preparedAnchor();
    try {
      await store.persistPrepared(prepared);
      const freezeAttempt = host.dependency.coordinator.beginFreeze();

      await expect(
        store.persistPrepared(preparedAnchor("2026-12-05T00:01:00.000Z")),
      ).rejects.toThrow();
      await expect(
        store.clearPrepared(prepared.canonicalStatement),
      ).rejects.toThrow();
      expect(await store.readPrepared()).toEqual(prepared);

      host.dependency.coordinator.abortFreezeBeforeDiagnostic(
        freezeAttempt,
        "test_freeze_abort",
      );
      await store.clearPrepared(prepared.canonicalStatement);
      expect(await store.readPrepared()).toBeNull();
    } finally {
      store.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects construction without a canonical coordinator before touching the store path", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-prepared-anchor-no-host-"),
    );
    const path = join(directory, "prepared.sqlite");
    try {
      expect(
        () =>
          new SqliteLotteryEvidenceCapturePreparedAnchorStore(
            path,
            undefined as never,
          ),
      ).toThrow("A canonical quiescence coordinator dependency is required");
      expect(existsSync(path)).toBe(false);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects the coordinator database path before creating prepared-anchor schema", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-prepared-anchor-coordinator-path-"),
    );
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(directory, "quiescence.sqlite"),
    });
    const coordinatorPath = host.dependency.databasePath;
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
            new SqliteLotteryEvidenceCapturePreparedAnchorStore(
              databasePath,
              host.dependency,
            ),
        ).toThrow(
          "Prepared anchor store and quiescence coordinator require distinct database paths",
        );
      }

      const database = new DatabaseSync(coordinatorPath);
      try {
        const table = database
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
          )
          .get("lottery_evidence_capture_prepared_anchor");
        expect(table).toBeUndefined();
      } finally {
        database.close();
      }
    } finally {
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects in-memory database paths under the bootstrap participant", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-prepared-anchor-memory-"),
    );
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(directory, "quiescence.sqlite"),
    });
    try {
      expect(
        () =>
          new SqliteLotteryEvidenceCapturePreparedAnchorStore(
            ":memory:",
            host.dependency,
          ),
      ).toThrow("requires a persistent SQLite path");
    } finally {
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
