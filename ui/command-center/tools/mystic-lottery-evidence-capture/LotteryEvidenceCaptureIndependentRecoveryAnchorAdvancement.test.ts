import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider } from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  advanceLotteryEvidenceCaptureIndependentRecoveryAnchor,
  type LotteryEvidenceCapturePreparedAnchor,
  type LotteryEvidenceCapturePreparedAnchorStore,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.js";

const GENESIS_HASH = "0".repeat(64);

function createHarness(options?: { loseCommitResponse?: boolean }) {
  const anchorKeys = generateKeyPairSync("ed25519");
  const archiveKeys = generateKeyPairSync("ed25519");
  const innerProvider =
    new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
  let loseNextResponse = options?.loseCommitResponse ?? false;
  const provider = {
    readLatest: () => innerProvider.readLatest(),
    compareAndAppend: async (
      input: Parameters<typeof innerProvider.compareAndAppend>[0],
    ) => {
      const result = await innerProvider.compareAndAppend(input);
      if (loseNextResponse) {
        loseNextResponse = false;
        throw new Error("synthetic response lost after provider commit");
      }
      return result;
    },
  };
  let auditSequence = 0;
  let auditHeadHash = GENESIS_HASH;
  const audit = {
    verifyChain: async () => ({
      valid: true,
      verifiedEventCount: auditSequence,
      headSequence: auditSequence,
      headHash: auditHeadHash,
      errors: [],
    }),
    getChainHashAtSequence: async (sequence: number) =>
      sequence === 0
        ? GENESIS_HASH
        : sequence === auditSequence
          ? auditHeadHash
          : null,
  };
  const archiveReader = {
    list: async () => [] as readonly string[],
    get: async () => null as string | null,
  };
  const outbox = {
    listPendingCheckpointBatches: async () => [] as const,
  };
  let prepared: LotteryEvidenceCapturePreparedAnchor | null = null;
  const preparedStore: LotteryEvidenceCapturePreparedAnchorStore = {
    readPrepared: async () => (prepared ? { ...prepared } : null),
    persistPrepared: async (value) => {
      if (
        prepared &&
        (prepared.expectedPreviousSequence !== value.expectedPreviousSequence ||
          prepared.expectedPreviousDigest !== value.expectedPreviousDigest ||
          prepared.canonicalStatement !== value.canonicalStatement)
      )
        throw new Error("prepared anchor conflict");
      prepared = { ...value };
    },
    clearPrepared: async (expected) => {
      if (!prepared || prepared.canonicalStatement !== expected) {
        throw new Error("prepared anchor clear mismatch");
      }
      prepared = null;
    },
  };
  const input = () => ({
    provider,
    anchorTrustedKeys: {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "anchor-test-key" && keyVersion === 1
          ? { publicKey: anchorKeys.publicKey, status: "trusted" as const }
          : null,
    },
    audit,
    archiveReader,
    archiveTrustedKeys: { resolve: async () => null },
    outbox,
    preparedStore,
    anchorPrivateKey: anchorKeys.privateKey,
    anchorKeyId: "anchor-test-key",
    anchorKeyVersion: 1,
    archiveKeyId: "archive-test-key",
    archiveKeyVersion: 1,
    archivePublicKey: archiveKeys.publicKey,
    now: () => new Date("2026-12-05T00:00:00.000Z"),
  });
  return {
    input,
    setAuditHead(sequence: number, hash: string) {
      auditSequence = sequence;
      auditHeadHash = hash;
    },
    loseNextCommitResponse() {
      loseNextResponse = true;
    },
    getPrepared: () => prepared,
    provider,
  };
}

describe("advanceLotteryEvidenceCaptureIndependentRecoveryAnchor", () => {
  it("creates and reads back an explicit empty genesis anchor", async () => {
    const harness = createHarness();
    const result = await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
      harness.input(),
    );
    expect(result.status).toBe("advanced");
    expect(result.anchorSequence).toBe(1);
    expect(await harness.provider.readLatest()).toMatchObject({
      anchorSequence: 1,
      anchorDigest: result.anchorDigest,
    });
    expect(harness.getPrepared()).toBeNull();
    await expect(
      advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(harness.input()),
    ).resolves.toMatchObject({ status: "already_anchored", anchorSequence: 1 });
  });

  it("reuses exact prepared bytes after a provider commit response is lost", async () => {
    const harness = createHarness({ loseCommitResponse: true });
    await expect(
      advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(harness.input()),
    ).rejects.toThrow("synthetic response lost");
    const preparedAfterLostResponse = harness.getPrepared();
    expect(preparedAfterLostResponse?.canonicalStatement).toBeTruthy();
    const committed = await harness.provider.readLatest();
    expect(committed?.canonicalStatement).toBe(
      preparedAfterLostResponse?.canonicalStatement,
    );

    const retry = await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
      harness.input(),
    );
    expect(retry.status).toBe("advanced");
    expect(retry.anchorSequence).toBe(1);
    expect(harness.getPrepared()).toBeNull();
    expect((await harness.provider.readLatest())?.canonicalStatement).toBe(
      preparedAfterLostResponse?.canonicalStatement,
    );
  });

  it("does not accept an exact committed retry when local state has since rolled back", async () => {
    const harness = createHarness();
    await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
      harness.input(),
    );
    harness.setAuditHead(1, "1".repeat(64));
    harness.loseNextCommitResponse();

    await expect(
      advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(harness.input()),
    ).rejects.toThrow("synthetic response lost");
    expect(harness.getPrepared()?.canonicalStatement).toBeTruthy();

    harness.setAuditHead(0, GENESIS_HASH);
    await expect(
      advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(harness.input()),
    ).rejects.toThrow("rollback_detected");
    expect(harness.getPrepared()?.canonicalStatement).toBeTruthy();
  });

  it("advances only when the verified local audit head is ahead of the anchor", async () => {
    const harness = createHarness();
    await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
      harness.input(),
    );
    harness.setAuditHead(1, "1".repeat(64));

    const result = await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
      harness.input(),
    );
    expect(result.status).toBe("advanced");
    expect(result.anchorSequence).toBe(2);
    const latest = await harness.provider.readLatest();
    expect(latest?.anchorSequence).toBe(2);
    expect(harness.getPrepared()).toBeNull();
  });
});
