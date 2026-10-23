import {
  describe,
  expect,
  it,

} from "vitest";


import {
  CouncilBicanhAutonomousEvidenceWorkRuntime,
} from "../CouncilBicanhAutonomousEvidenceWorkRuntime";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "../CouncilBicanhAutonomousEvidenceWorkInvocation";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type {
  DurableRealityProofVerification,
} from "../../../evidence/verification/DurableRealityProofVerificationContract";


const createVerifiedRealityProof =
  (): DurableRealityProofVerification => ({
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



const createTestRuntime =
  (): CouncilBicanhAutonomousEvidenceWorkRuntime => {
    const verifier: CouncilBicanhRealityProofVerificationProvider = {
      verify: async () => createVerifiedRealityProof(),
    };

    const work =
      new CouncilBicanhAutonomousEvidenceWorkInvocation(
        undefined,
        undefined,
        undefined,
        verifier,
      );

    return new CouncilBicanhAutonomousEvidenceWorkRuntime(work);
  };
describe(
  "MCK-BI-CANH-AUTONOMY-001.3 � Autonomous Work Execution Runtime",
  () => {

    it(
      "executes autonomous evidence work from CREATED to RUNNING to COMPLETED",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const runtime = createTestRuntime();

        const workId =
          "MCK-BI-CANH-AUTONOMY-001.3-WORK-001";


        const objective =
          "Council autonomously executes live B� C?nh evidence work without manual content extraction.";


        const result =
          await runtime.execute({

            workId,

            objective,

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-AUTONOMY-001.3",

            question:
              "Can Council autonomously execute the complete B� C?nh evidence work lifecycle?",
            securityContext:
               createTestSecurityContext(),
          });


        expect(result)
          .not
          .toBeNull();


        expect(result.work.workId)
          .toBe(workId);


        expect(result.work.objective)
          .toBe(objective);


        expect(result.lifecycle.workId)
          .toBe(workId);


        expect(result.lifecycle.objective)
          .toBe(objective);


        expect(result.lifecycle.status)
          .toBe("COMPLETED");


        expect(result.lifecycle.createdAt)
          .toBeTruthy();


        expect(result.lifecycle.startedAt)
          .toBeTruthy();


        expect(result.lifecycle.completedAt)
          .toBeTruthy();


        expect(result.work.decisionContext)
          .toBeTruthy();


        expect(result.work.workingMemoryEntry)
          .toBeTruthy();

      },

    );


    it(
      "keeps lifecycle identity available after autonomous execution",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const runtime = createTestRuntime();


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.3-WORK-002";


        const objective =
          "Verify autonomous lifecycle identity remains addressable after execution.";


        await runtime.execute({

          workId,

          objective,

          requester:
            "COUNCIL",

          checkpoint:
            "MCK-BI-CANH-AUTONOMY-001.3",

          question:
            "Does the autonomous work remain addressable by workId?",
          securityContext:
           createTestSecurityContext(),
        });


        const lifecycle =
          runtime.getLifecycle(
            workId,
          );


        expect(lifecycle)
          .not
          .toBeNull();


        expect(lifecycle!.workId)
          .toBe(workId);


        expect(lifecycle!.objective)
          .toBe(objective);


        expect(lifecycle!.status)
          .toBe("COMPLETED");

      },

    );

  },

);



