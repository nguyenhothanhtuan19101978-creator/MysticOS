import { describe, expect, it } from "vitest";
import {
  HUB_RECEIPT_SIGNING_ALGORITHM,
  HUB_RECEIPT_SIGNING_PURPOSE,
  signHubEnrollmentReceipt,
  type HubReceiptProviderSignRequest,
  type HubReceiptSigningJob,
  type HubReceiptSigningProvider,
  type HubReceiptTrustedKey,
} from "./hubReceiptSigner";

const KEY_ID = "11111111-1111-4111-8111-111111111111";
const JOB_ID = "22222222-2222-4222-8222-222222222222";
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
const job: HubReceiptSigningJob = {
  jobId: JOB_ID,
  keyId: KEY_ID,
  purpose: HUB_RECEIPT_SIGNING_PURPOSE,
  canonicalPayload: "sample",
};

function providerReturning(
  signatureDer: Uint8Array = DER_SIGNATURE,
  overrides: Partial<{ keyId: string; algorithm: string }> = {},
  observe?: (request: HubReceiptProviderSignRequest) => void,
): HubReceiptSigningProvider {
  return {
    async sign(request) {
      observe?.(request);
      return {
        keyId: overrides.keyId ?? KEY_ID,
        algorithm: (overrides.algorithm ?? HUB_RECEIPT_SIGNING_ALGORITHM) as typeof HUB_RECEIPT_SIGNING_ALGORITHM,
        signatureDer,
      };
    },
  };
}

describe("Hub enrollment receipt signer contract", () => {
  it("uses the fixed purpose/algorithm and returns verified 64-byte P1363", async () => {
    let observed: HubReceiptProviderSignRequest | undefined;
    const result = await signHubEnrollmentReceipt(
      job,
      providerReturning(DER_SIGNATURE, {}, request => { observed = request; }),
      trustedKey,
    );
    expect(observed?.jobId).toBe(JOB_ID);
    expect(observed?.keyId).toBe(KEY_ID);
    expect(observed?.purpose).toBe(HUB_RECEIPT_SIGNING_PURPOSE);
    expect(observed?.algorithm).toBe(HUB_RECEIPT_SIGNING_ALGORITHM);
    expect(observed ? new TextDecoder().decode(observed.message) : undefined).toBe("sample");
    expect(result.signature.byteLength).toBe(64);
    expect(result.encoding).toBe("IEEE-P1363");
    expect(result.keyId).toBe(KEY_ID);
    expect(result.jobId).toBe(JOB_ID);
  });

  it("rejects an untrusted key ID before calling the provider", async () => {
    let called = false;
    const provider = providerReturning(DER_SIGNATURE, {}, () => { called = true; });
    await expect(signHubEnrollmentReceipt(
      { ...job, keyId: "33333333-3333-4333-8333-333333333333" },
      provider,
      trustedKey,
    )).rejects.toThrow(/does not match the trusted key/);
    expect(called).toBe(false);
  });

  it("rejects unsupported purpose and oversized payload before provider access", async () => {
    let called = false;
    const provider = providerReturning(DER_SIGNATURE, {}, () => { called = true; });
    await expect(signHubEnrollmentReceipt(
      { ...job, purpose: "arbitrary-bytes" as typeof HUB_RECEIPT_SIGNING_PURPOSE },
      provider,
      trustedKey,
    )).rejects.toThrow(/purpose is not permitted/);
    await expect(signHubEnrollmentReceipt(
      { ...job, canonicalPayload: "x".repeat(16 * 1024 + 1) },
      provider,
      trustedKey,
    )).rejects.toThrow(/exceeds the signing limit/);
    expect(called).toBe(false);
  });

  it("rejects provider key or algorithm substitution", async () => {
    await expect(signHubEnrollmentReceipt(
      job,
      providerReturning(DER_SIGNATURE, { keyId: "33333333-3333-4333-8333-333333333333" }),
      trustedKey,
    )).rejects.toThrow(/mismatched key or algorithm/);
    await expect(signHubEnrollmentReceipt(
      job,
      providerReturning(DER_SIGNATURE, { algorithm: "RS256" }),
      trustedKey,
    )).rejects.toThrow(/mismatched key or algorithm/);
  });

  it("rejects malformed DER and cryptographically invalid provider output", async () => {
    await expect(signHubEnrollmentReceipt(
      job,
      providerReturning(new Uint8Array()),
      trustedKey,
    )).rejects.toThrow(/DER signature/);
    await expect(signHubEnrollmentReceipt(
      { ...job, canonicalPayload: "different message" },
      providerReturning(),
      trustedKey,
    )).rejects.toThrow(/invalid receipt signature/);
  });

  it("propagates provider timeout and transport failures without fabricating a receipt", async () => {
    const provider: HubReceiptSigningProvider = {
      async sign() {
        throw new Error("provider timeout");
      },
    };
    await expect(signHubEnrollmentReceipt(job, provider, trustedKey))
      .rejects.toThrow("provider timeout");
  });
});
