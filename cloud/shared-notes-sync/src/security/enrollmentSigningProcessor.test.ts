import { describe, expect, it, vi } from "vitest";
import {
  HUB_RECEIPT_SIGNING_ALGORITHM,
  HUB_RECEIPT_SIGNING_PURPOSE,
  type HubReceiptProviderSignRequest,
  type HubReceiptSigningProvider,
  type HubReceiptTrustedKey,
} from "./hubReceiptSigner";
import {
  processEnrollmentSigningJob,
  type EnrollmentSigningJobRepository,
} from "./enrollmentSigningProcessor";
import type { EnrollmentSigningJob } from "./enrollmentStore";

const KEY_ID = "11111111-1111-4111-8111-111111111111";
const JOB_ID = "22222222-2222-4222-8222-222222222222";
const LEASE_TOKEN = "33333333-3333-4333-8333-333333333333";
const DER_SIGNATURE_HEX =
  "3046022100efd48b2aacb6a8fd1140dd9cd45e81d69d2c877b56aaf991c34d0ea84eaf3716" +
  "022100f7cb1c942d657c41d436c7a1b6e29f65f3e900dbb9aff4064dc4ab2f843acda8";
const DER_SIGNATURE = Uint8Array.from(
  DER_SIGNATURE_HEX.match(/.{2}/g)!.map(byte => Number.parseInt(byte, 16)),
);
const trustedKey: HubReceiptTrustedKey = {
  keyId: KEY_ID,
  publicJwk: {
    kty: "EC",
    crv: "P-256",
    x: "YP7UuiVanTHJYet0xjVtaMBJuJI7Yfps5mliLmDyn7Y",
    y: "eQP-EAi4vJmkGunpVii8ZPLxsgwtfp9Rd6PClNRGIpk",
    ext: true,
    key_ops: ["verify"],
  },
};

const signingJob: EnrollmentSigningJob = {
  jobId: JOB_ID,
  requestId: "44444444-4444-4444-8444-444444444444",
  keyId: KEY_ID,
  purpose: HUB_RECEIPT_SIGNING_PURPOSE,
  algorithm: HUB_RECEIPT_SIGNING_ALGORITHM,
  payloadJson: "sample",
  payloadSha256: "a".repeat(64),
  status: "signing",
  leaseToken: LEASE_TOKEN,
  leaseExpiresAt: "2026-11-20T06:01:00.000Z",
  attemptCount: 1,
  signatureP1363Hex: null,
  signedAt: null,
};

function makeRepository(overrides: Partial<{
  claimed: EnrollmentSigningJob | null;
  completed: boolean;
  requeued: boolean;
  quarantined: boolean;
}> = {}): EnrollmentSigningJobRepository & {
  calls: { complete: unknown[]; requeue: unknown[]; quarantine: unknown[] };
} {
  const calls = { complete: [] as unknown[], requeue: [] as unknown[], quarantine: [] as unknown[] };
  return {
    calls,
    async claim() { return overrides.claimed === undefined ? signingJob : overrides.claimed; },
    async complete(input) {
      calls.complete.push(input);
      return overrides.completed ?? true;
    },
    async requeue(...args) {
      calls.requeue.push(args);
      return overrides.requeued ?? true;
    },
    async quarantine(...args) {
      calls.quarantine.push(args);
      return overrides.quarantined ?? true;
    },
  };
}

function providerReturning(
  signatureDer: Uint8Array = DER_SIGNATURE,
  observe?: (request: HubReceiptProviderSignRequest) => void,
): HubReceiptSigningProvider {
  return {
    async sign(request) {
      observe?.(request);
      return { keyId: KEY_ID, algorithm: HUB_RECEIPT_SIGNING_ALGORITHM, signatureDer };
    },
  };
}

function clock(): () => string {
  const times = [
    "2026-11-20T06:00:00.000Z",
    "2026-11-20T06:00:01.000Z",
    "2026-11-20T06:00:02.000Z",
  ];
  return () => times.shift() ?? "2026-11-20T06:00:03.000Z";
}

describe("durable enrollment signing processor", () => {
  it("claims, signs the frozen payload, verifies it and completes under the same lease", async () => {
    const repository = makeRepository();
    let providerRequest: HubReceiptProviderSignRequest | undefined;
    const result = await processEnrollmentSigningJob(
      repository,
      JOB_ID,
      providerReturning(DER_SIGNATURE, request => { providerRequest = request; }),
      trustedKey,
      { now: clock() },
    );
    expect(result).toEqual({ status: "signed" });
    expect(providerRequest).toMatchObject({
      jobId: JOB_ID,
      keyId: KEY_ID,
      purpose: HUB_RECEIPT_SIGNING_PURPOSE,
      algorithm: HUB_RECEIPT_SIGNING_ALGORITHM,
    });
    expect(new TextDecoder().decode(providerRequest!.message)).toBe("sample");
    expect(repository.calls.complete).toHaveLength(1);
    expect(repository.calls.requeue).toHaveLength(0);
    expect(repository.calls.quarantine).toHaveLength(0);
  });

  it("does not call the provider when another worker owns the lease", async () => {
    const repository = makeRepository({ claimed: null });
    let called = false;
    const provider = providerReturning(DER_SIGNATURE, () => { called = true; });
    const result = await processEnrollmentSigningJob(
      repository, JOB_ID, provider, trustedKey, { now: clock() },
    );
    expect(result).toEqual({ status: "busy" });
    expect(called).toBe(false);
  });

  it("does not call the provider when the claimed lease has already expired", async () => {
    const repository = makeRepository({
      claimed: { ...signingJob, leaseExpiresAt: "2026-11-20T06:00:00.500Z" },
    });
    let called = false;
    const provider = providerReturning(DER_SIGNATURE, () => { called = true; });
    const result = await processEnrollmentSigningJob(
      repository, JOB_ID, provider, trustedKey, { now: clock() },
    );
    expect(result).toEqual({ status: "lease_lost" });
    expect(called).toBe(false);
    expect(repository.calls.complete).toHaveLength(0);
    expect(repository.calls.requeue).toHaveLength(0);
  });

  it("requeues transient provider failures under the current lease", async () => {
    const repository = makeRepository();
    const provider: HubReceiptSigningProvider = {
      async sign() { throw new Error("provider timeout"); },
    };
    const result = await processEnrollmentSigningJob(
      repository, JOB_ID, provider, trustedKey, { now: clock() },
    );
    expect(result).toEqual({ status: "retry_queued" });
    expect(repository.calls.requeue).toHaveLength(1);
    expect(repository.calls.complete).toHaveLength(0);
  });

  it("quarantines malformed provider signature output instead of retrying it", async () => {
    const repository = makeRepository();
    const result = await processEnrollmentSigningJob(
      repository, JOB_ID, providerReturning(new Uint8Array()), trustedKey, { now: clock() },
    );
    expect(result).toEqual({ status: "quarantined" });
    expect(repository.calls.quarantine).toHaveLength(1);
    expect(repository.calls.requeue).toHaveLength(0);
    expect(repository.calls.complete).toHaveLength(0);
  });

  it("aborts a provider call at the configured timeout and ignores a late signature", async () => {
    vi.useFakeTimers();
    try {
      const repository = makeRepository();
      let signal: AbortSignal | undefined;
      let resolveLate: ((value: { keyId: string; algorithm: typeof HUB_RECEIPT_SIGNING_ALGORITHM; signatureDer: Uint8Array }) => void) | undefined;
      const provider: HubReceiptSigningProvider = {
        sign(_request, requestSignal) {
          signal = requestSignal;
          return new Promise(resolve => { resolveLate = resolve; });
        },
      };
      const pending = processEnrollmentSigningJob(
        repository, JOB_ID, provider, trustedKey,
        { now: clock(), providerTimeoutMilliseconds: 10 },
      );
      await vi.advanceTimersByTimeAsync(10);
      const result = await pending;
      expect(result).toEqual({ status: "retry_queued" });
      expect(signal?.aborted).toBe(true);
      expect(repository.calls.requeue).toHaveLength(1);
      expect(repository.calls.complete).toHaveLength(0);
      resolveLate?.({ keyId: KEY_ID, algorithm: HUB_RECEIPT_SIGNING_ALGORITHM, signatureDer: DER_SIGNATURE });
      await Promise.resolve();
      expect(repository.calls.complete).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("rejects a provider timeout that does not leave the lease safety margin", async () => {
    const repository = makeRepository();
    await expect(processEnrollmentSigningJob(
      repository, JOB_ID, providerReturning(), trustedKey,
      { now: clock(), leaseMilliseconds: 10_000, providerTimeoutMilliseconds: 6_000 },
    )).rejects.toThrow(/leave at least 5 seconds/);
    expect(repository.calls.complete).toHaveLength(0);
    expect(repository.calls.requeue).toHaveLength(0);
  });

  it("reports lease loss when completion no longer owns the current lease", async () => {
    const repository = makeRepository({ completed: false });
    const result = await processEnrollmentSigningJob(
      repository, JOB_ID, providerReturning(), trustedKey, { now: clock() },
    );
    expect(result).toEqual({ status: "lease_lost" });
    expect(repository.calls.complete).toHaveLength(1);
  });
});
