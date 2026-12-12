import { performance } from "node:perf_hooks";
import type {
  LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

export interface LotteryEvidenceCaptureRecoveryDrillResult {
  readonly status: "verified";
  readonly restoredRecordCount: number;
  readonly archiveSequence: number;
  readonly headCheckpointDigest: string;
  readonly elapsedMilliseconds: number;
}

export interface LotteryEvidenceCaptureRecoveryDrillInput {
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  /** Complete surviving source chain, read from genesis. */
  readonly source: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
  /** Empty restore target; append semantics must reject replacement. */
  readonly destination: LotteryEvidenceCaptureAuditCheckpointArchivePublisher &
    LotteryEvidenceCaptureAuditCheckpointArchiveReader;
  readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  /** Independently retained expected head from the recovery anchor. */
  readonly expectedArchiveSequence: number;
  readonly expectedHeadCheckpointDigest: string;
  /** Monotonic clock; injectable only to make synthetic tests deterministic. */
  readonly nowMilliseconds?: () => number;
}

/**
 * Synthetic/local recovery drill: copy the complete signed archive chain to an
 * empty restore target, verify exact read-back bytes, then verify every
 * checkpoint and archive-link signature from genesis. The expected head must
 * come from the independently retained recovery anchor, not from the source.
 *
 * This measures only the adapter/restore path exercised by this drill. It does
 * not establish independent custody or production RTO.
 */

export async function runLotteryEvidenceCaptureRecoveryDrill(
  input: LotteryEvidenceCaptureRecoveryDrillInput,
): Promise<LotteryEvidenceCaptureRecoveryDrillResult> {
  const coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
    input.dependency,
  ]).coordinator;
  return coordinator.runOperation("recovery.restore", () =>
    coordinator.runParticipant("recovery.restore", () =>
      coordinator.runParticipant("archive.restore", () =>
        runLotteryEvidenceCaptureRecoveryDrillWithinOperation(
          input,
          coordinator,
        ),
      ),
    ),
  );
}

async function runLotteryEvidenceCaptureRecoveryDrillWithinOperation(
  input: LotteryEvidenceCaptureRecoveryDrillInput,
  coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"],
): Promise<LotteryEvidenceCaptureRecoveryDrillResult> {
  if (
    !Number.isSafeInteger(input.expectedArchiveSequence) ||
    input.expectedArchiveSequence < 1
  ) {
    throw new Error(
      "Recovery drill requires a positive anchored archive sequence",
    );
  }
  if (!/^[a-f0-9]{64}$/.test(input.expectedHeadCheckpointDigest)) {
    throw new Error("Recovery drill expected head digest is malformed");
  }

  const clock = input.nowMilliseconds ?? (() => performance.now());
  const startedAt = clock();
  if (!Number.isFinite(startedAt))
    throw new Error("Recovery drill monotonic clock is invalid");

  const sourceVerification =
    await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      reader: input.source,
      trustedKeys: input.trustedKeys,
    });
  if (!sourceVerification.valid) {
    throw new Error(
      "Recovery drill source chain verification failed: " +
        sourceVerification.errors.join(", "),
    );
  }
  if (
    sourceVerification.headArchiveSequence !== input.expectedArchiveSequence ||
    sourceVerification.headCheckpointDigest !==
      input.expectedHeadCheckpointDigest
  ) {
    throw new Error(
      "Recovery drill source does not match the independently anchored archive head",
    );
  }

  for (const archiveRecordId of sourceVerification.loadedRecordIds) {
    const sourceBytes = await input.source.get(archiveRecordId);
    if (sourceBytes === null) {
      throw new Error(
        "Recovery drill source entry disappeared during restore: " +
          archiveRecordId,
      );
    }
    const entry =
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(sourceBytes);
    const appended = await coordinator.runParticipant("archive.append", () =>
      input.destination.append(sourceBytes),
    );
    if (appended.archiveRecordId !== entry.record.archiveRecordId) {
      throw new Error(
        "Recovery drill destination returned a mismatched archive identity",
      );
    }
    const restoredBytes = await input.destination.get(archiveRecordId);
    if (restoredBytes !== sourceBytes) {
      throw new Error(
        "Recovery drill exact-byte readback mismatch at " + archiveRecordId,
      );
    }
  }

  const destinationVerification =
    await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      reader: input.destination,
      trustedKeys: input.trustedKeys,
    });
  if (!destinationVerification.valid) {
    throw new Error(
      "Recovery drill restored chain verification failed: " +
        destinationVerification.errors.join(", "),
    );
  }
  if (
    destinationVerification.loadedRecordIds.length !==
      sourceVerification.loadedRecordIds.length ||
    destinationVerification.loadedRecordIds.some(
      (id, index) => id !== sourceVerification.loadedRecordIds[index],
    ) ||
    destinationVerification.headArchiveSequence !==
      input.expectedArchiveSequence ||
    destinationVerification.headCheckpointDigest !==
      input.expectedHeadCheckpointDigest
  ) {
    throw new Error(
      "Recovery drill restored chain does not match the anchored expected chain",
    );
  }

  const finishedAt = clock();
  if (!Number.isFinite(finishedAt) || finishedAt < startedAt) {
    throw new Error(
      "Recovery drill monotonic clock moved backwards or became invalid",
    );
  }

  return Object.freeze({
    status: "verified",
    restoredRecordCount: destinationVerification.verifiedRecordCount,
    archiveSequence: destinationVerification.headArchiveSequence,
    headCheckpointDigest: destinationVerification.headCheckpointDigest!,
    elapsedMilliseconds: finishedAt - startedAt,
  });
}
