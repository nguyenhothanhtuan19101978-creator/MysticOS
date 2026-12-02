import { beforeEach, describe, expect, it, vi } from "vitest";
import { canonicalizeEnrollmentReceipt, type EnrollmentReceiptV2 } from "./enrollmentReceipt";
import {
  canonicalizeHubTrustAnchor,
  verifyBundledHubTrustAnchor,
  type HubTrustAnchorV1
} from "./hubTrustAnchor";
import {
  SharedNotesEnrollmentCoordinator,
  type EnrollmentIdentityStore,
  type EnrollmentTrustStore
} from "./enrollmentCoordinator";
import type { LocalDeviceIdentity } from "../../local/sharedNotesDeviceKeyRepository";
import type { HubTrustStateV1 } from "../../local/sharedNotesHubTrustStateRepository";

const now = new Date("2026-11-19T04:00:00.000Z");
const deviceId = "423e4567-e89b-4d3a-a456-426614174000";
const workspaceId = "523e4567-e89b-4d3a-a456-426614174000";
const signingKeyId = "623e4567-e89b-4d3a-a456-426614174000";
const ecdhKeyId = "723e4567-e89b-4d3a-a456-426614174000";
const fingerprintSha256 = "a".repeat(64);

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function fixture() {
  const hubPair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
  ) as CryptoKeyPair;
  const manifest: HubTrustAnchorV1 = {
    schemaVersion: 1,
    keyId: "823e4567-e89b-4d3a-a456-426614174000",
    algorithm: "ECDSA-P256-SHA256",
    publicJwk: await crypto.subtle.exportKey("jwk", hubPair.publicKey),
    notBefore: "2026-11-18T00:00:00.000Z",
    notAfter: "2026-12-01T00:00:00.000Z"
  };
  const digest = await crypto.subtle.digest(
    "SHA-256", new TextEncoder().encode(canonicalizeHubTrustAnchor(manifest))
  );
  const pin = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const anchor = await verifyBundledHubTrustAnchor(manifest, pin, now);
  const unsigned: Omit<EnrollmentReceiptV2, "signature"> = {
    schemaVersion: 2,
    receiptId: crypto.randomUUID(),
    requestId: crypto.randomUUID(),
    hubKeyId: anchor.keyId,
    deviceId,
    workspaceId,
    signingKeyId,
    ecdhKeyId,
    fingerprintSha256,
    status: "approved",
    issuedAt: "2026-11-19T03:59:00.000Z",
    expiresAt: "2026-11-19T04:10:00.000Z"
  };
  const signature = new Uint8Array(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    hubPair.privateKey,
    new TextEncoder().encode(canonicalizeEnrollmentReceipt(unsigned))
  ));
  const receipt: EnrollmentReceiptV2 = { ...unsigned, signature: base64Url(signature) };
  const binding = {
    enrollmentState: "pending" as const,
    hubDeviceId: deviceId,
    workspaceId,
    signingKeyId,
    ecdhKeyId,
    expectedFingerprintSha256: fingerprintSha256
  };
  const identity: LocalDeviceIdentity = {
    localDeviceId: "923e4567-e89b-4d3a-a456-426614174000",
    signingKeyId,
    ecdhKeyId,
    enrollmentState: "approved",
    hubDeviceId: deviceId,
    workspaceId,
    createdAt: "2026-11-19T03:00:00.000Z",
    updatedAt: now.toISOString(),
    schemaVersion: 2
  };
  const trustState = { stateVersion: 7 } as HubTrustStateV1;
  const identityStore: EnrollmentIdentityStore = {
    getEnrollmentReceiptBinding: vi.fn(async () => binding),
    acceptVerifiedEnrollmentReceipt: vi.fn(async (_verified, _guard) => {
      void _verified;
      void _guard;
      return identity;
    })
  };
  const trustStore: EnrollmentTrustStore = {
    getAnchorForHistoricalReceipt: vi.fn(async () => anchor),
    getState: vi.fn(async () => trustState)
  };
  return { receipt, anchor, binding, identity, trustState, identityStore, trustStore };
}

describe("SharedNotesEnrollmentCoordinator", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("selects the receipt key from durable trust and commits with its exact state version", async () => {
    const f = await fixture();
    const coordinator = new SharedNotesEnrollmentCoordinator(f.identityStore, f.trustStore);
    const result = await coordinator.acceptApprovalReceipt(f.receipt, now);
    expect(result.enrollmentState).toBe("approved");
    expect(f.trustStore.getAnchorForHistoricalReceipt).toHaveBeenCalledWith(
      f.anchor.keyId, f.receipt.issuedAt
    );
    expect(f.identityStore.acceptVerifiedEnrollmentReceipt).toHaveBeenCalledWith(
      expect.objectContaining({ receiptId: f.receipt.receiptId }),
      { expectedStateVersion: 7, hubKeyId: f.anchor.keyId }
    );
  });

  it("rejects a receipt whose signature is modified before persistence", async () => {
    const f = await fixture();
    const coordinator = new SharedNotesEnrollmentCoordinator(f.identityStore, f.trustStore);
    const tampered = { ...f.receipt, signature: base64Url(new Uint8Array(64)) };
    await expect(coordinator.acceptApprovalReceipt(tampered, now)).rejects.toThrow(/signature/);
    expect(f.identityStore.acceptVerifiedEnrollmentReceipt).not.toHaveBeenCalled();
  });

  it("allows an expired receipt only for an already-approved durable replay", async () => {
    const f = await fixture();
    vi.mocked(f.identityStore.getEnrollmentReceiptBinding).mockResolvedValue({
      ...f.binding,
      enrollmentState: "approved"
    });
    const coordinator = new SharedNotesEnrollmentCoordinator(f.identityStore, f.trustStore);
    const result = await coordinator.acceptApprovalReceipt(
      f.receipt,
      new Date("2026-11-19T05:00:00.000Z")
    );
    expect(result.enrollmentState).toBe("approved");
    expect(f.identityStore.acceptVerifiedEnrollmentReceipt).toHaveBeenCalledOnce();
  });

  it("fails closed when durable trust state is absent", async () => {
    const f = await fixture();
    vi.mocked(f.trustStore.getState).mockResolvedValue(null);
    const coordinator = new SharedNotesEnrollmentCoordinator(f.identityStore, f.trustStore);
    await expect(coordinator.acceptApprovalReceipt(f.receipt, now)).rejects.toThrow(/not initialized/);
    expect(f.identityStore.acceptVerifiedEnrollmentReceipt).not.toHaveBeenCalled();
  });

  it("rejects malformed trust-key selectors before consulting repositories", async () => {
    const f = await fixture();
    const coordinator = new SharedNotesEnrollmentCoordinator(f.identityStore, f.trustStore);
    await expect(coordinator.acceptApprovalReceipt({ ...f.receipt, hubKeyId: 7 }, now))
      .rejects.toThrow(/signing key/);
    expect(f.trustStore.getAnchorForHistoricalReceipt).not.toHaveBeenCalled();
    expect(f.identityStore.acceptVerifiedEnrollmentReceipt).not.toHaveBeenCalled();
  });
});
