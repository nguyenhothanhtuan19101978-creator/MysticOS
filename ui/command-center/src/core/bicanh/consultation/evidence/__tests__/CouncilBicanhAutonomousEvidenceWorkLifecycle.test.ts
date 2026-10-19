import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";

import { createTestSecurityContext } from "../../../../security/context/__tests__/createTestSecurityContext";

import type { CouncilBicanhAutonomousEvidenceWorkResponse } from "../CouncilBicanhAutonomousEvidenceWorkContract";

import { bootCommunication } from "../../../../kernel/boot/bootCommunication";

import { NodeCouncilBicanhEvidenceFileProvider } from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type { DurableRealityProofVerification } from "../../../evidence/verification/DurableRealityProofVerificationContract";

const testVerifiedRealityProof = (): DurableRealityProofVerification => ({
  kind: "DURABLE_REALITY_PROOF_VERIFICATION",
  verified: true,
  integrityValid: true,
  proofValid: true,
  targetUrlValid: true,
  fingerprint: "test-reality-proof-fingerprint",
  expectedFingerprint: "test-reality-proof-fingerprint",
  verifiedAt: new Date().toISOString(),
  reasons: [
    "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
    "TEST_REALITY_PROOF_VERIFIED",
  ],
});

const testRealityProofVerifier: CouncilBicanhRealityProofVerificationProvider =
  {
    verify: async () => testVerifiedRealityProof(),
  };

describe("MCK-BI-CANH-AUTONOMY-001.2 — Autonomous Work Lifecycle", () => {
  it("completes an autonomous evidence work through its lifecycle", async () => {
    await bootCommunication(
      new NodeCouncilBicanhEvidenceFileProvider(),
      undefined,
      undefined,
      undefined,
      testRealityProofVerifier,
    );

    const result =
      await queryBus.executeAsync<CouncilBicanhAutonomousEvidenceWorkResponse>({
        name: "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

        payload: {
          workId: "MCK-BI-CANH-AUTONOMY-001.2-WORK-001",

          objective: "Verify autonomous evidence work lifecycle.",

          requester: "COUNCIL",

          checkpoint: "MCK-BI-CANH-AUTONOMY-001.2",

          question:
            "Can Council execute autonomous evidence work through a complete lifecycle?",

          securityContext: createTestSecurityContext(),
        },
      });

    expect(result).not.toBeNull();

    expect(result!.lifecycle.workId).toBe(
      "MCK-BI-CANH-AUTONOMY-001.2-WORK-001",
    );

    expect(result!.lifecycle.objective).toBe(
      "Verify autonomous evidence work lifecycle.",
    );

    expect(result!.lifecycle.status).toBe("COMPLETED");

    expect(result!.lifecycle.createdAt).toBeTypeOf("string");

    expect(result!.lifecycle.startedAt).toBeTypeOf("string");

    expect(result!.lifecycle.completedAt).toBeTypeOf("string");

    expect(result!.lifecycle.failureReason).toBeUndefined();
  });
});
