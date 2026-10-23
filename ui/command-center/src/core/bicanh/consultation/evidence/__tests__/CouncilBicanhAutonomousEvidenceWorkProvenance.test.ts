import { describe, expect, it } from "vitest";

import { bootCommunication } from "../../../../kernel/boot/bootCommunication";

import { NodeCouncilBicanhEvidenceFileProvider } from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";
import type { DurableRealityProofVerification } from "../../../evidence/verification/DurableRealityProofVerificationContract";

import { queryBus } from "../../../../communication";

import { createTestSecurityContext } from "../../../../security/context/__tests__/createTestSecurityContext";

import type { CouncilBicanhAutonomousEvidenceWorkProvenance } from "../CouncilBicanhAutonomousEvidenceWorkProvenanceContract";

const createTestVerifiedRealityProof = (): DurableRealityProofVerification => ({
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

const testRealityProofVerificationProvider: CouncilBicanhRealityProofVerificationProvider =
  {
    verify: async () => createTestVerifiedRealityProof(),
  };
describe("MCK-BI-CANH-CONSULTATION-015.5 � Council Autonomous Evidence Work Provenance", () => {
  it("retrieves autonomous evidence work provenance through the query bus", async () => {
    await bootCommunication(
      new NodeCouncilBicanhEvidenceFileProvider(),
      undefined,
      undefined,
      undefined,
      testRealityProofVerificationProvider,
    );

    const result =
      await queryBus.executeAsync<CouncilBicanhAutonomousEvidenceWorkProvenance>(
        {
          name: "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",

          payload: {
            workId: "MCK-BI-CANH-CONSULTATION-015.5-WORK",

            objective:
              "Acquire verified evidence provenance for the current dashboard state.",

            requester: "COUNCIL",

            checkpoint: "MCK-BI-CANH-CONSULTATION-015.5",

            question: "Dashboard hi?n t?i c� tr?ng th�i g�?",

            securityContext: createTestSecurityContext(),
          },
        },
      );

    expect(result).not.toBeNull();

    if (result === null) {
      throw new Error(
        "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE returned null",
      );
    }

    expect(result.kind).toBe(
      "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",
    );

    expect(result.checkpoint).toBe("MCK-BI-CANH-CONSULTATION-015.5");

    expect(result.requester).toBe("COUNCIL");

    expect(result.question).toBe("Dashboard hi?n t?i c� tr?ng th�i g�?");

    expect(result.assessment).toBeDefined();

    expect(result.severity).toBeDefined();

    expect(typeof result.decisionReady).toBe("boolean");

    expect(result.evidenceAvailable).toBe(true);
    expect(result.assessment).toBe("PARTIAL");
    expect(result.decisionReady).toBe(false);

    expect(result.sources).toEqual(
      expect.arrayContaining([
        "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

        "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

        "GET_EVIDENCE_BUNDLE",

        "GET_BICANH_REALITY_ASSESSMENT",

        "GET_EVIDENCE_MANIFEST",

        "GET_CONTENT",

        "GET_RUNTIME",

        "GET_FILE_EVIDENCE",

        "GET_DASHBOARD_SNAPSHOT",
      ]),
    );

    expect(result.sources.length).toBe(9);

    expect(result.createdAt).toBeDefined();

    expect(Number.isNaN(Date.parse(result.createdAt))).toBe(false);

    console.log("=== COUNCIL AUTONOMOUS EVIDENCE WORK PROVENANCE ===");

    console.log(JSON.stringify(result, null, 2));
  });
});
