import {
  generateKeyPairSync,
  sign as signBytes,
  type KeyObject,
} from "node:crypto";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import {
  FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
  FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
  createFounderGovernanceApprovalSigningPayload,
  type FounderGovernanceApprovalUnsignedRecord,
} from "../auth-contracts/FounderGovernanceApproval.js";
import { FounderGovernanceApprovalVerifier } from "./FounderGovernanceApprovalVerifier.js";

const NOW = 1_800_000_000_000;

function createSignedRecord(privateKey: KeyObject) {
  const unsigned: FounderGovernanceApprovalUnsignedRecord = {
    schemaVersion: 1,
    approvalId: "00000000-0000-4000-8000-000000000001",
    founderId: "FOUNDER-001",
    founderSessionId: "a".repeat(32),
    action: "RUNTIME.RESTART",
    resource: "runtime:runtime-01",
    requestDigest: "b".repeat(64),
    digestAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
    canonicalizationVersion:
      FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
    policyRevision: "rb01-founder-governance-v1",
    approvedAt: NOW,
    expiresAt: NOW + 60_000,
    nonce: "c".repeat(64),
    signatureAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
    signingKeyId: "founder-key-01",
  };
  const signature = signBytes(
    null,
    Buffer.from(createFounderGovernanceApprovalSigningPayload(unsigned)),
    privateKey,
  );
  return { ...unsigned, signature: signature.toString("base64url") };
}

describe("FounderGovernanceApprovalVerifier", () => {
  it("verifies only a valid Ed25519 signature from the trusted key ID", async () => {
    const keys = generateKeyPairSync("ed25519");
    const resolver = {
      resolve: vi.fn(async (keyId: string) =>
        keyId === "founder-key-01" ? keys.publicKey : null,
      ),
    };
    const verifier = new FounderGovernanceApprovalVerifier(resolver);
    const privateKeyVerifier = new FounderGovernanceApprovalVerifier({
      resolve: async () => keys.privateKey,
    });
    const record = createSignedRecord(keys.privateKey);
    await expect(verifier.verifyRecord(record)).resolves.toBe(true);
    const payload = Buffer.from("cross-realm-founder-approval");
    const signature = signBytes(null, payload, keys.privateKey);
    const foreignPayload = runInNewContext("Uint8Array.from(values)", {
      values: Array.from(payload),
    }) as Uint8Array;
    const foreignSignature = runInNewContext("Uint8Array.from(values)", {
      values: Array.from(signature),
    }) as Uint8Array;
    await expect(
      verifier.verify("founder-key-01", foreignPayload, foreignSignature),
    ).resolves.toBe(true);
    await expect(privateKeyVerifier.verifyRecord(record)).resolves.toBe(false);
    await expect(
      verifier.verifyRecord({ ...record, action: "RUNTIME.DELETE" }),
    ).resolves.toBe(false);
    await expect(
      verifier.verifyRecord({ ...record, signingKeyId: "untrusted-key" }),
    ).resolves.toBe(false);
    expect(resolver.resolve).toHaveBeenCalledWith("untrusted-key");
  });

  it("rejects malformed records, non-canonical signatures, and unavailable key resolution", async () => {
    const keys = generateKeyPairSync("ed25519");
    const trusted = new FounderGovernanceApprovalVerifier({
      resolve: async () => keys.publicKey,
    });
    const unavailable = new FounderGovernanceApprovalVerifier({
      resolve: async () => null,
    });
    const record = createSignedRecord(keys.privateKey);
    await expect(unavailable.verifyRecord(null)).resolves.toBe(false);
    await expect(
      trusted.verifyRecord({ ...record, signature: "A".repeat(86) }),
    ).resolves.toBe(false);
    await expect(
      trusted.verifyRecord({ ...record, expiresAt: NOW + 60_001 }),
    ).resolves.toBe(false);
    await expect(
      trusted.verifyRecord({
        ...record,
        approvalId: "------------------------------------",
      }),
    ).resolves.toBe(false);
    await expect(
      trusted.verifyRecord({ ...record, unexpected: true }),
    ).resolves.toBe(false);
    await expect(trusted.verifyRecord(record)).resolves.toBe(true);
  });
});
