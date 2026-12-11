import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider } from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  advanceLotteryEvidenceCaptureIndependentRecoveryAnchor,
  type LotteryEvidenceCapturePreparedAnchor,
  type LotteryEvidenceCapturePreparedAnchorStore,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.js";

const GENESIS_HASH = "0".repeat(64);
const harnesses: Array<{ close(): void }> = [];

afterEach(() => {
  for (const harness of harnesses.splice(0)) harness.close();
});

function createHarness(options?: { loseCommitResponse?: boolean }) {
  const rootDirectory = mkdtempSync(
    join(tmpdir(), "mystic-anchor-advancement-test-"),
  );
  const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(rootDirectory);
  const observedScopes: Array<{
    leaseId: string;
    operationKind: string;
    participantIds: readonly string[];
  }> = [];
  const anchorKeys = generateKeyPairSync("ed25519");
  const archiveKeys = generateKeyPairSync("ed25519");
  const innerProvider =
    new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
  let loseNextResponse = options?.loseCommitResponse ?? false;
  const observeScope = () => {
    const snapshot = host.dependency.coordinator.getCurrentOperationSnapshot();
    if (snapshot) observedScopes.push(snapshot);
  };
  const provider = {
    readLatest: () => {
      observeScope();
      return innerProvider.readLatest();
    },
    compareAndAppend: async (
      input: Parameters<typeof innerProvider.compareAndAppend>[0],
    ) => {
      observeScope();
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
    dependency: host.dependency,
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
  const harness = {
    input,
    setAuditHead(sequence: number, hash: string) {
      auditSequence = sequence;
      auditHeadHash = hash;
    },
    loseNextCommitResponse() {
      loseNextResponse = true;
    },
    getPrepared: () => prepared,
    getObservedScopes: () => [...observedScopes],
    provider,
    close() {
      host.close();
      rmSync(rootDirectory, { recursive: true, force: true });
    },
  };
  harnesses.push(harness);
  return harness;
}

describe("advanceLotteryEvidenceCaptureIndependentRecoveryAnchor", () => {
  it("holds a direct anchor.advance lease across provider read and nested provider CAS", async () => {
    const harness = createHarness();
    const result = await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
      harness.input(),
    );
    expect(result.status).toBe("advanced");
    const scopes = harness.getObservedScopes();
    expect(scopes.length).toBeGreaterThan(0);
    expect(new Set(scopes.map((scope) => scope.leaseId)).size).toBe(1);
    expect(
      scopes.every((scope) => scope.operationKind === "anchor.advance"),
    ).toBe(true);
    expect(
      scopes.some((scope) =>
        scope.participantIds.includes("anchor.provider.cas"),
      ),
    ).toBe(true);
    expect(
      harness.input().dependency.coordinator.getStatus().activeLeaseCount,
    ).toBe(0);
  });

  it("reuses a compatible capture parent lease for the complete anchor advancement", async () => {
    const harness = createHarness();
    let parentLeaseId: string | null = null;
    await harness
      .input()
      .dependency.coordinator.runOperation(
        "lottery-worker.capture",
        async () => {
          parentLeaseId =
            harness.input().dependency.coordinator.getCurrentOperationSnapshot()
              ?.leaseId ?? null;
          await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
            harness.input(),
          );
          const nested = harness
            .input()
            .dependency.coordinator.getCurrentOperationSnapshot();
          expect(nested?.leaseId).toBe(parentLeaseId);
          expect(nested?.participantIds).toContain("anchor.advance");
          expect(nested?.participantIds).toContain("anchor.provider.cas");
        },
      );
    expect(parentLeaseId).not.toBeNull();
    expect(harness.getObservedScopes().length).toBeGreaterThan(0);
    expect(
      harness
        .getObservedScopes()
        .every((scope) => scope.leaseId === parentLeaseId),
    ).toBe(true);
    expect(
      harness.input().dependency.coordinator.getStatus().activeLeaseCount,
    ).toBe(0);
  });

  it("rejects anchor admission while freezing before any provider read or CAS", async () => {
    const harness = createHarness();
    const coordinator = harness.input().dependency.coordinator;
    const freezeAttempt = coordinator.beginFreeze();
    try {
      await expect(
        advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(harness.input()),
      ).rejects.toThrow(/rejects new operations while mode is FREEZING/);
      expect(harness.getObservedScopes()).toEqual([]);
      expect(harness.getPrepared()).toBeNull();
    } finally {
      coordinator.abortFreezeBeforeDiagnostic(
        freezeAttempt,
        "test_anchor_advance_freeze_abort",
      );
    }
  });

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
