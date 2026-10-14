import { describe, expect, it } from "vitest";

import { bootCommunication } from "../../../../kernel/boot/bootCommunication";
import {
  createTestRealityProofVerificationProvider,
  prepareTestRealitySurface,
} from "../../../evidence/verification/__tests__/createTestRealityProofVerificationProvider";

import { queryBus } from "../../../../communication";

import { CouncilConsultationChannel } from "../CouncilConsultationChannel";

import { COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY } from "../CouncilConsultationChannelContract";

import { createCouncilConsultationTestSecurityContext } from "./CouncilConsultationSecurityTestContext";

import type { CouncilAutonomousEvidenceWorkChannelResponse } from "../CouncilConsultationChannelContract";

import { NodeCouncilBicanhEvidenceFileProvider } from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type { DurableRealityProofVerification } from "../../../evidence/verification/DurableRealityProofVerificationContract";

describe("MCK-BI-CANH-CONSULTATION-015.6 — Council Autonomous Evidence Work Result Channel", () => {
  it("routes autonomous evidence work through the live Council → Bí Cảnh consultation channel", async () => {
    prepareTestRealitySurface();
    await bootCommunication(
      new NodeCouncilBicanhEvidenceFileProvider(),
      undefined,
      undefined,
      undefined,
      createTestRealityProofVerificationProvider(),
    );

    const channel = new CouncilConsultationChannel(
      undefined,
      createTestRealityProofVerificationProvider(),
    );

    channel.register();

    const securityContext = createCouncilConsultationTestSecurityContext();

    const result =
      await queryBus.executeAsync<CouncilAutonomousEvidenceWorkChannelResponse>(
        {
          name: COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY,

          payload: {
            requester: "COUNCIL",

            workId: "MCK-015.6-WORK-001",

            objective: "Verify autonomous evidence work result",

            checkpoint: "MCK-BI-CANH-CONSULTATION-015.6",

            question: "Dashboard hiện tại có trạng thái gì?",

            securityContext,
          },
        },
      );

    expect(result).toBeDefined();

    expect(result.work).toBeDefined();

    expect(result.work.kind).toBe("COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK");

    expect(result.work.workId).toBe("MCK-015.6-WORK-001");

    expect(result.work.objective).toBe(
      "Verify autonomous evidence work result",
    );

    expect(result.work.checkpoint).toBe("MCK-BI-CANH-CONSULTATION-015.6");

    expect(result.work.decisionContext).toBeDefined();

    expect(result.work.workingMemoryEntry).toBeDefined();

    expect(result.work.lifecycle).toBeDefined();

    expect(result.work.lifecycle.status).toBe("COMPLETED");

    expect(result.work.createdAt).toBeDefined();

    expect(result.work.summary).toBeDefined();

    expect(result.security).toBeDefined();

    expect(result.security.allowed).toBe(true);

    console.log("=== COUNCIL AUTONOMOUS EVIDENCE WORK RESULT ===");

    console.log(JSON.stringify(result, null, 2));
  });

  it("fails closed when Reality Proof verification is rejected", async () => {
    const rejectedRealityProof: DurableRealityProofVerification = {
      kind: "DURABLE_REALITY_PROOF_VERIFICATION",

      verified: false,

      integrityValid: false,

      proofValid: true,

      targetUrlValid: true,

      fingerprint: "actual-reality-proof",

      expectedFingerprint: "expected-reality-proof",

      verifiedAt: "2026-10-08T00:00:00.000Z",

      reasons: ["REALITY_PROOF_REJECTED"],
    };

    const realityProofVerificationProvider: CouncilBicanhRealityProofVerificationProvider =
      {
        verify: async () => rejectedRealityProof,
      };

    prepareTestRealitySurface();
    await bootCommunication(
      new NodeCouncilBicanhEvidenceFileProvider(),
      undefined,
      undefined,
      undefined,
      realityProofVerificationProvider,
    );

    const channel = new CouncilConsultationChannel(
      undefined,
      realityProofVerificationProvider,
    );

    channel.register();

    const securityContext = createCouncilConsultationTestSecurityContext();

    await expect(
      queryBus.executeAsync<CouncilAutonomousEvidenceWorkChannelResponse>({
        name: COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY,

        payload: {
          requester: "COUNCIL",

          workId: "MCK-015.6-WORK-REALITY-REJECTED",

          objective: "Reject non-authoritative Reality Proof",

          checkpoint: "MCK-BI-CANH-CONSULTATION-015.6-REALITY",

          question: "Is the current Reality Proof authoritative?",

          securityContext,
        },
      }),
    ).rejects.toThrow(
      "Council autonomous evidence work requires authoritative evidence bundle",
    );
  });

  it("denies autonomous evidence work when the security boundary rejects the request", async () => {
    prepareTestRealitySurface();
    await bootCommunication(
      new NodeCouncilBicanhEvidenceFileProvider(),
      undefined,
      undefined,
      undefined,
      createTestRealityProofVerificationProvider(),
    );

    const channel = new CouncilConsultationChannel();

    channel.register();

    const deniedContext = createCouncilConsultationTestSecurityContext([]);

    await expect(
      channel.requestAutonomousEvidenceWork({
        requester: "COUNCIL",

        workId: "MCK-015.6-WORK-DENIED",

        objective: "Denied autonomous evidence work",

        checkpoint: "MCK-BI-CANH-CONSULTATION-015.6-DENIED",

        question: "Should this be denied?",

        securityContext: deniedContext,
      }),
    ).rejects.toThrow(
      "Council autonomous evidence work denied by security boundary",
    );
  });
});
