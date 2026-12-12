import { createHash } from "node:crypto";
import type {
  XosombAuthorizedCaptureManifest,
  XosombAuthorizedCaptureRequest,
} from "../../src/features/mystic-number-lab/contracts/XosombAuthorizedCaptureContracts.js";
import type {
  XosombCaptureExecutionInput,
  XosombCaptureExecutionResult,
} from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";
import { validateXosombAuthorizedCaptureRequest } from "../../src/features/mystic-number-lab/validation/validateXosombAuthorizedCapture.js";
import type { LotteryEvidenceCaptureManifest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import type {
  LotteryEvidenceCaptureAttemptLedger,
  LotteryEvidenceCaptureAttemptRecord,
} from "./LotteryEvidenceCaptureAttemptLedger.js";
import type { LotteryEvidenceCaptureAuditSink } from "./LotteryEvidenceCaptureWorker.js";
import { getXosombAuthorizationEvaluationDate } from "../../src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureClock.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

const ATTEMPT_ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;

export interface XosombCaptureExecutionAdapterPort {
  execute(
    input: XosombCaptureExecutionInput,
  ): Promise<XosombCaptureExecutionResult>;
}

export interface XosombCaptureExecutionWorkerOptions {
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  readonly adapter: XosombCaptureExecutionAdapterPort;
  readonly ledger: LotteryEvidenceCaptureAttemptLedger;
  readonly audit: LotteryEvidenceCaptureAuditSink;
  readonly leaseOwner: string;
  readonly createLeaseToken: () => string;
  /** Must exceed the adapter's bounded transport timeout. */
  readonly leaseDurationMs: number;
  readonly now: () => Date;
}

export interface XosombCaptureExecutionWorkerResult {
  readonly manifest: XosombAuthorizedCaptureManifest;
  readonly storageKey: string;
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean")
    return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value))
      throw new Error("XOSOMB request contains a non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value))
    return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
    return (
      "{" +
      entries
        .map(([key, entry]) => JSON.stringify(key) + ":" + canonicalJson(entry))
        .join(",") +
      "}"
    );
  }
  throw new Error("XOSOMB request contains a non-JSON value");
}

function fingerprintRequest(request: XosombAuthorizedCaptureRequest): string {
  return (
    "sha256:" +
    createHash("sha256").update(canonicalJson(request), "utf8").digest("hex")
  );
}

function fingerprintRequestValue(value: unknown): {
  readonly requestId: string;
  readonly fingerprint: string;
} {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(
      "XOSOMB request must be an object when recovering a durable attempt",
    );
  }
  const requestId = (value as Record<string, unknown>).requestId;
  if (typeof requestId !== "string" || !requestId.trim()) {
    throw new Error(
      "XOSOMB recovery request must include its original requestId",
    );
  }
  return {
    requestId,
    fingerprint:
      "sha256:" +
      createHash("sha256").update(canonicalJson(value), "utf8").digest("hex"),
  };
}

export class XosombCaptureExecutionWorker {
  private readonly options: XosombCaptureExecutionWorkerOptions;

  constructor(options: XosombCaptureExecutionWorkerOptions) {
    this.options = options;
    assertLotteryEvidenceCaptureQuiescenceDependencyGraph([options.dependency]);
    if (!options.leaseOwner.trim()) throw new Error("leaseOwner is required");
    if (
      !Number.isSafeInteger(options.leaseDurationMs) ||
      options.leaseDurationMs < 1
    ) {
      throw new Error("leaseDurationMs must be a positive safe integer");
    }
    if (
      typeof options.createLeaseToken !== "function" ||
      typeof options.now !== "function"
    ) {
      throw new Error("Lease token factory and clock are required");
    }
  }

  private now(): Date {
    const value = this.options.now();
    if (!(value instanceof Date) || !Number.isFinite(value.getTime())) {
      throw new Error("XOSOMB execution worker clock returned an invalid date");
    }
    return value;
  }

  private async renewLease(
    record: LotteryEvidenceCaptureAttemptRecord,
  ): Promise<LotteryEvidenceCaptureAttemptRecord> {
    const renewedAt = this.now();
    const currentExpiry = Date.parse(record.leaseExpiresAt);
    if (!Number.isFinite(currentExpiry))
      throw new Error("Attempt ledger returned an invalid lease expiry");
    const leaseExpiresAt = new Date(
      Math.max(
        renewedAt.getTime() + this.options.leaseDurationMs,
        currentExpiry + 1,
      ),
    ).toISOString();
    const renewed = await this.options.ledger.renewLease({
      captureAttemptId: record.captureAttemptId,
      expectedRevision: record.revision,
      leaseToken: record.leaseToken,
      renewedAt: renewedAt.toISOString(),
      leaseExpiresAt,
    });
    if (renewed.disposition !== "advanced") {
      throw new Error(
        "XOSOMB capture attempt lease was lost before a durable transition",
      );
    }
    return renewed.record;
  }

  execute(
    input: Omit<XosombCaptureExecutionInput, "captureId">,
    captureAttemptId: string,
  ): Promise<XosombCaptureExecutionWorkerResult> {
    const coordinator = this.options.dependency.coordinator;
    return coordinator.runOperation("xosomb.capture", () =>
      coordinator.runParticipant("capture.xosomb.direct", () =>
        this.executeWithinOperation(input, captureAttemptId),
      ),
    );
  }

  private async executeWithinOperation(
    input: Omit<XosombCaptureExecutionInput, "captureId">,
    captureAttemptId: string,
  ): Promise<XosombCaptureExecutionWorkerResult> {
    if (!ATTEMPT_ID.test(captureAttemptId))
      throw new Error("captureAttemptId must be a stable identifier");

    // Compare the caller's original request identity even when authorization has
    // expired. Recovery must never let a reused attempt ID return another request's
    // stored result.
    const existing = await this.options.ledger.get(captureAttemptId);
    if (
      existing &&
      (existing.status === "stored" || existing.status === "audited")
    ) {
      const supplied = fingerprintRequestValue(input.request);
      if (
        supplied.requestId !== existing.requestId ||
        supplied.fingerprint !== existing.requestFingerprint
      ) {
        throw new Error(
          "XOSOMB capture attempt ID is already bound to a different authorized request",
        );
      }
    }
    // An audited retry is a read-only return after identity matching; no source
    // permission revalidation, transport, storage, or duplicate audit is needed.
    if (existing?.status === "audited") {
      if (!existing.manifest || !existing.storageKey) {
        throw new Error(
          "Audited XOSOMB attempt is missing its persisted manifest or storage key",
        );
      }
      return {
        manifest:
          existing.manifest as unknown as XosombAuthorizedCaptureManifest,
        storageKey: existing.storageKey,
      };
    }

    let request: XosombAuthorizedCaptureRequest | undefined;
    let requestId: string;
    let requestFingerprint: string;
    if (existing?.status === "stored") {
      requestId = existing.requestId;
      requestFingerprint = existing.requestFingerprint;
    } else {
      const trustedAsOfDate = getXosombAuthorizationEvaluationDate(
        (input.request as Record<string, unknown> | null)?.requestedAt,
        this.now(),
      );
      if (input.asOfDate !== trustedAsOfDate) {
        throw new Error(
          "XOSOMB authorization must be evaluated against the trusted current date in the source timezone",
        );
      }
      const requestResult = validateXosombAuthorizedCaptureRequest({
        request: input.request,
        authorization: input.authorization,
        sourceRegistryEntries: input.sourceRegistryEntries,
        sourceEvidenceRecords: input.sourceEvidenceRecords,
        asOfDate: input.asOfDate,
      });
      if (!requestResult.valid) {
        throw new Error(
          "Invalid authorized XOSOMB request: " +
            requestResult.issues.map((issue) => issue.code).join(", "),
        );
      }
      request = requestResult.value;
      requestId = request.requestId;
      requestFingerprint = fingerprintRequest(request);
    }
    const reservedAt = this.now();
    const reservation = await this.options.ledger.reserve({
      captureAttemptId,
      requestId,
      requestFingerprint,
      reservedAt: reservedAt.toISOString(),
      leaseOwner: this.options.leaseOwner,
      leaseToken: this.options.createLeaseToken(),
      leaseExpiresAt: new Date(
        reservedAt.getTime() + this.options.leaseDurationMs,
      ).toISOString(),
    });

    if (reservation.disposition === "conflict") {
      throw new Error(
        "XOSOMB capture attempt ID is already bound to a different authorized request",
      );
    }
    if (reservation.disposition === "in_progress") {
      throw new Error(
        "XOSOMB capture attempt is already in progress under another live lease",
      );
    }
    if (reservation.disposition === "completed") {
      const completed = reservation.record;
      if (!completed.manifest || !completed.storageKey) {
        throw new Error(
          "Completed XOSOMB attempt is missing its persisted manifest or storage key",
        );
      }
      return {
        manifest:
          completed.manifest as unknown as XosombAuthorizedCaptureManifest,
        storageKey: completed.storageKey,
      };
    }

    let record = reservation.record;
    if (record.status === "reserved") {
      if (!request)
        throw new Error(
          "Reserved XOSOMB attempt requires a currently authorized request",
        );
      const result = await this.options.adapter.execute({
        ...input,
        captureId: captureAttemptId,
      });
      record = await this.renewLease(record);
      const stored = await this.options.ledger.markStored({
        captureAttemptId,
        expectedRevision: record.revision,
        leaseToken: record.leaseToken,
        contentHash: result.manifest.contentHash,
        storageKey: result.storageKey,
        manifest: result.manifest as unknown as LotteryEvidenceCaptureManifest,
        storedAt: this.now().toISOString(),
      });
      if (
        stored.disposition === "conflict" ||
        stored.record.status !== "stored"
      ) {
        throw new Error("XOSOMB attempt could not persist its stored manifest");
      }
      record = stored.record;
    }

    if (
      record.status !== "stored" ||
      !record.manifest ||
      !record.contentHash ||
      !record.storageKey
    ) {
      throw new Error(
        "Stored XOSOMB attempt is missing its durable recovery data",
      );
    }

    // A reclaimed stored attempt resumes here; it never invokes transport or storage again.
    record = await this.renewLease(record);
    const manifest =
      record.manifest as unknown as XosombAuthorizedCaptureManifest;
    await this.options.audit.append({
      idempotencyKey: captureAttemptId,
      eventType: "lottery.evidence_capture.stored",
      occurredAt: manifest.capturedAt,
      requestId: record.requestId,
      captureId: captureAttemptId,
      sourceRecordId: manifest.sourceRecordId,
      contentHash: record.contentHash,
      storageKey: record.storageKey,
      manifest: record.manifest,
    });

    const audited = await this.options.ledger.markAudited({
      captureAttemptId,
      expectedRevision: record.revision,
      leaseToken: record.leaseToken,
      auditedAt: this.now().toISOString(),
    });
    if (
      audited.disposition === "conflict" ||
      audited.record.status !== "audited"
    ) {
      throw new Error(
        "XOSOMB audit was appended but the attempt could not be marked audited",
      );
    }
    return {
      manifest: audited.record
        .manifest as unknown as XosombAuthorizedCaptureManifest,
      storageKey: audited.record.storageKey!,
    };
  }
}
