import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import { SqliteLotteryEvidenceCapturePreparedAnchorStore } from "./SqliteLotteryEvidenceCapturePreparedAnchorStore.js";

function preparedAnchor(issuedAt = "2026-12-05T00:00:00.000Z") {
  const keys = generateKeyPairSync("ed25519");
  const statement = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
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
    canonicalStatement: serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(statement),
  };
}

describe("SqliteLotteryEvidenceCapturePreparedAnchorStore", () => {
  it("preserves exact prepared bytes across close and reopen", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-prepared-anchor-"));
    const path = join(directory, "prepared.sqlite");
    const prepared = preparedAnchor();
    const first = new SqliteLotteryEvidenceCapturePreparedAnchorStore(path);
    try {
      await first.persistPrepared(prepared);
      await first.persistPrepared(prepared);
      expect(await first.readPrepared()).toEqual(prepared);
    } finally {
      first.close();
    }

    const restarted = new SqliteLotteryEvidenceCapturePreparedAnchorStore(path);
    try {
      expect(await restarted.readPrepared()).toEqual(prepared);
      await restarted.clearPrepared(prepared.canonicalStatement);
      expect(await restarted.readPrepared()).toBeNull();
    } finally {
      restarted.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects conflicting prepared bytes and a mismatched clear", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-prepared-anchor-conflict-"));
    const store = new SqliteLotteryEvidenceCapturePreparedAnchorStore(join(directory, "prepared.sqlite"));
    const prepared = preparedAnchor();
    try {
      await store.persistPrepared(prepared);
      await expect(store.persistPrepared(preparedAnchor("2026-12-05T00:01:00.000Z")))
        .rejects.toThrow("A different prepared anchor is already persisted");
      await expect(store.clearPrepared("different-bytes")).rejects.toThrow(
        "Prepared anchor clear does not match the persisted statement",
      );
      expect(await store.readPrepared()).toEqual(prepared);
    } finally {
      store.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects in-memory database paths", () => {
    expect(() => new SqliteLotteryEvidenceCapturePreparedAnchorStore(":memory:"))
      .toThrow("requires a persistent SQLite path");
  });
});
