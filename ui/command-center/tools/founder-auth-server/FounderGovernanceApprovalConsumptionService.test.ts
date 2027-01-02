import { generateKeyPairSync, sign as signBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { FounderAuthenticatedSession } from "./FounderAuthenticationSessionService.js";
import { FounderGovernanceApprovalConsumptionService } from "./FounderGovernanceApprovalConsumptionService.js";
import { FounderGovernanceApprovalVerifier } from "./FounderGovernanceApprovalVerifier.js";
import {
  createFounderGovernanceApprovalSigningPayload,
  createFounderGovernanceApprovalSnapshot,
  FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
  FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
  FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
  type FounderGovernanceApprovalIntent,
  type FounderGovernanceApprovalRecord,
  type FounderGovernanceApprovalUnsignedRecord,
} from "../auth-contracts/FounderGovernanceApproval.js";

const TOKEN = "a".repeat(64);
const NOW = 1_800_000_000_000;
const POLICY = "rb01-founder-governance-v1";
const SESSION: FounderAuthenticatedSession = {
  founderId: "FOUNDER-001",
  sessionId: "b".repeat(32),
  authenticatedAt: NOW - 1000,
  lastActiveAt: NOW,
};
const INTENT: FounderGovernanceApprovalIntent = {
  action: "RUNTIME.RESTART",
  resource: "runtime:runtime-01",
  changeSet: { runtimeId: "runtime-01", force: false },
};

function createHarness(
  resolve: (
    token: string,
  ) => Promise<FounderAuthenticatedSession | null> = async () => SESSION,
) {
  const keys = generateKeyPairSync("ed25519");
  const snapshot = createFounderGovernanceApprovalSnapshot(INTENT, POLICY);
  const unsigned: FounderGovernanceApprovalUnsignedRecord = {
    schemaVersion: 1,
    approvalId: "00000000-0000-4000-8000-000000000001",
    founderId: SESSION.founderId,
    founderSessionId: SESSION.sessionId,
    action: snapshot.action,
    resource: snapshot.resource,
    requestDigest: snapshot.requestDigest,
    digestAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
    canonicalizationVersion:
      FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
    policyRevision: POLICY,
    approvedAt: NOW - 10,
    expiresAt: NOW - 10 + FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
    nonce: "c".repeat(64),
    signatureAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
    signingKeyId: "founder-key-01",
  };
  const signature = signBytes(
    null,
    Buffer.from(createFounderGovernanceApprovalSigningPayload(unsigned)),
    keys.privateKey,
  );
  const record: FounderGovernanceApprovalRecord = {
    ...unsigned,
    signature: signature.toString("base64url"),
  };
  let consumed = false;
  const ledger = {
    get: vi.fn(() => record),
    consumeOnce: vi.fn(() => {
      if (consumed) return null;
      consumed = true;
      return record;
    }),
  };
  const sessions = { resolve: vi.fn(resolve) };
  const verifier = new FounderGovernanceApprovalVerifier({
    resolve: async (keyId) =>
      keyId === "founder-key-01" ? keys.publicKey : null,
  });
  const service = new FounderGovernanceApprovalConsumptionService({
    sessions,
    ledger,
    verifier,
    now: () => NOW,
  });
  return { service, sessions, ledger, record };
}

describe("FounderGovernanceApprovalConsumptionService", () => {
  it("checks the live Founder session and consumes the exact approval once", async () => {
    const harness = createHarness();
    const request = {
      sessionToken: TOKEN,
      approvalId: harness.record.approvalId,
      intent: INTENT,
      policyRevision: POLICY,
    };
    await expect(harness.service.consume(request)).resolves.toEqual(
      harness.record,
    );
    await expect(harness.service.consume(request)).resolves.toBeNull();
    expect(harness.sessions.resolve).toHaveBeenCalledTimes(4);
    expect(harness.ledger.consumeOnce).toHaveBeenCalledTimes(2);
  });

  it("allows at most one concurrent successful consumption", async () => {
    const harness = createHarness();
    const request = {
      sessionToken: TOKEN,
      approvalId: harness.record.approvalId,
      intent: INTENT,
      policyRevision: POLICY,
    };
    const results = await Promise.all([
      harness.service.consume(request),
      harness.service.consume(request),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("fails closed for changed scope or a revoked session", async () => {
    const scope = createHarness();
    await expect(
      scope.service.consume({
        sessionToken: TOKEN,
        approvalId: scope.record.approvalId,
        intent: { ...INTENT, action: "RUNTIME.DELETE" },
        policyRevision: POLICY,
      }),
    ).resolves.toBeNull();
    expect(scope.ledger.consumeOnce).not.toHaveBeenCalled();

    const revoked = createHarness(async () => null);
    await expect(
      revoked.service.consume({
        sessionToken: TOKEN,
        approvalId: revoked.record.approvalId,
        intent: INTENT,
        policyRevision: POLICY,
      }),
    ).resolves.toBeNull();
  });
});
