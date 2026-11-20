import {
  claimEnrollmentSigningJob,
  completeEnrollmentSigningJob,
  quarantineEnrollmentSigningJob,
  requeueEnrollmentSigningJob,
  type EnrollmentD1Database,
  type EnrollmentSigningJob,
} from "./enrollmentStore";
import {
  signHubEnrollmentReceipt,
  HubReceiptProviderOutputError,
  type HubReceiptSigningProvider,
  type HubReceiptTrustedKey,
} from "./hubReceiptSigner";

export interface EnrollmentSigningJobRepository {
  claim(jobId: string, now: string, leaseMilliseconds: number): Promise<EnrollmentSigningJob | null>;
  complete(input: {
    readonly jobId: string;
    readonly leaseToken: string;
    readonly payloadSha256: string;
    readonly keyId: string;
    readonly signatureP1363: Uint8Array;
    readonly signedAt: string;
  }): Promise<boolean>;
  requeue(jobId: string, leaseToken: string, now: string): Promise<boolean>;
  quarantine(jobId: string, leaseToken: string, now: string): Promise<boolean>;
}

export function createD1EnrollmentSigningJobRepository(
  db: EnrollmentD1Database,
): EnrollmentSigningJobRepository {
  return {
    claim: (jobId, now, leaseMilliseconds) =>
      claimEnrollmentSigningJob(db, jobId, now, leaseMilliseconds),
    complete: input => completeEnrollmentSigningJob(db, input),
    requeue: (jobId, leaseToken, now) =>
      requeueEnrollmentSigningJob(db, jobId, leaseToken, now),
    quarantine: (jobId, leaseToken, now) =>
      quarantineEnrollmentSigningJob(db, jobId, leaseToken, now),
  };
}

export type EnrollmentSigningProcessResult =
  | { readonly status: "signed" }
  | { readonly status: "busy" }
  | { readonly status: "retry_queued" }
  | { readonly status: "quarantined" }
  | { readonly status: "lease_lost" };

export interface EnrollmentSigningProcessorOptions {
  readonly leaseMilliseconds?: number;
  /** Injectable canonical UTC clock for deterministic tests. */
  readonly now?: () => string;
}

/**
 * Processes one already-enqueued signing job. This function is deliberately
 * not mounted to HTTP, cron, or Worker fetch handlers; the caller must provide
 * an explicitly trusted key and signer provider.
 */
export async function processEnrollmentSigningJob(
  repository: EnrollmentSigningJobRepository,
  jobId: string,
  provider: HubReceiptSigningProvider,
  trustedKey: HubReceiptTrustedKey,
  options: EnrollmentSigningProcessorOptions = {},
): Promise<EnrollmentSigningProcessResult> {
  const now = options.now ?? (() => new Date().toISOString());
  const leaseMilliseconds = options.leaseMilliseconds ?? 60_000;
  const claimedAt = now();
  const job = await repository.claim(jobId, claimedAt, leaseMilliseconds);
  if (!job) return { status: "busy" };

  if (job.status !== "signing" || !job.leaseToken || !job.leaseExpiresAt) {
    if (job.leaseToken) await repository.requeue(job.jobId, job.leaseToken, now());
    return { status: "retry_queued" };
  }

  // D1 rechecks lease ownership on every state transition. This local preflight
  // also prevents invoking an external signer with an already-expired lease.
  const observedAt = now();
  const leaseExpiresAt = Date.parse(job.leaseExpiresAt);
  const observedAtMs = Date.parse(observedAt);
  if (
    !Number.isFinite(leaseExpiresAt) ||
    new Date(leaseExpiresAt).toISOString() !== job.leaseExpiresAt ||
    !Number.isFinite(observedAtMs) ||
    new Date(observedAtMs).toISOString() !== observedAt ||
    leaseExpiresAt <= observedAtMs
  ) {
    return { status: "lease_lost" };
  }

  let signed: Awaited<ReturnType<typeof signHubEnrollmentReceipt>>;
  try {
    signed = await signHubEnrollmentReceipt({
      jobId: job.jobId,
      keyId: job.keyId,
      purpose: job.purpose,
      canonicalPayload: job.payloadJson,
    }, provider, trustedKey);
  } catch (error) {
    const failedAt = now();
    if (error instanceof HubReceiptProviderOutputError) {
      const quarantined = await repository.quarantine(job.jobId, job.leaseToken, failedAt);
      return { status: quarantined ? "quarantined" : "lease_lost" };
    }
    const requeued = await repository.requeue(job.jobId, job.leaseToken, failedAt);
    return { status: requeued ? "retry_queued" : "lease_lost" };
  }

  const completed = await repository.complete({
    jobId: job.jobId,
    leaseToken: job.leaseToken,
    payloadSha256: job.payloadSha256,
    keyId: job.keyId,
    signatureP1363: signed.signature,
    signedAt: now(),
  });
  return { status: completed ? "signed" : "lease_lost" };
}
