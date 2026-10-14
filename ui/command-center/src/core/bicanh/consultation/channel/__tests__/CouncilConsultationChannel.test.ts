import {
  describe,
  expect,
  it,
} from "vitest";


import {
  queryBus,
} from "../../../../communication";


import {
  CouncilConsultationChannel,
} from "../CouncilConsultationChannel";


import type {
  CouncilConsultationChannelResponse,
} from "../CouncilConsultationChannelContract";


import {
  COUNCIL_BICANH_CONSULTATION_QUERY,
} from "../CouncilConsultationChannelContract";


import {
  createCouncilConsultationTestSecurityContext,
} from "./CouncilConsultationSecurityTestContext";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type {
  DurableRealityProofVerification,
} from "../../../evidence/verification/DurableRealityProofVerificationContract";



const createTestVerifiedRealityProof = (): DurableRealityProofVerification => ({
  kind: "DURABLE_REALITY_PROOF_VERIFICATION",
  verified: true,
  integrityValid: true,
  proofValid: true,
  targetUrlValid: true,
  fingerprint: "a".repeat(64),
  expectedFingerprint: "a".repeat(64),
  verifiedAt: "2026-01-01T00:00:00.000Z",
  reasons: ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID", "TEST_REALITY_PROOF_VERIFIED"],
});

const testRealityProofVerificationProvider: CouncilBicanhRealityProofVerificationProvider = {
  verify: async () => createTestVerifiedRealityProof(),
};
describe(
  "Council Live Consultation Channel",
  () => {


    it(
      "denies consultation without a security context",
      async () => {

        await bootCommunication();


        const channel =
          new CouncilConsultationChannel();


        const result =
          await channel.ask({

            requester:
              "council.member.01",

            question:
              "Evidence á»Ÿ Ä‘Ã¢u?",

            kind:
              "EVIDENCE",

            securityContext:
              null,

          });


        expect(
          result.accepted,
        ).toBe(false);


        expect(
          result.security.allowed,
        ).toBe(false);


        expect(
          result.security.capability,
        ).toBe(
          "EVIDENCE_READ",
        );


        expect(
          result.security.reason,
        ).toContain(
          "Security context",
        );

      },
    );


    it(
      "answers a council member through the live channel",
      async () => {

       await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
  undefined,
  undefined,
  undefined,
  testRealityProofVerificationProvider,
);


        const channel =
          new CouncilConsultationChannel(undefined, testRealityProofVerificationProvider);


        channel.register();


        const securityContext =
          createCouncilConsultationTestSecurityContext();


        const result =
          await queryBus.executeAsync<CouncilConsultationChannelResponse>({

            name:
              COUNCIL_BICANH_CONSULTATION_QUERY,

            payload: {

              requester:
                "council.member.01",

              question:
                "LÃ m tháº¿ nÃ o Ä‘á»ƒ láº¥y evidence tá»« BÃ­ Cáº£nh?",

              kind:
                "HOW",

              resource:
                "http://localhost:5173/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",

              securityContext,

            },

          });


        expect(
          result,
        ).toBeDefined();


        expect(
          result.channel,
        ).toBe(
          "COUNCIL_BICANH_CONSULTATION",
        );


        expect(
          result.accepted,
        ).toBe(true);


        expect(
          result.security.allowed,
        ).toBe(true);


        expect(
          result.security.capability,
        ).toBe(
          "EVIDENCE_READ",
        );


        expect(
          result.requester,
        ).toBe(
          "council.member.01",
        );


        expect(
          result.consultation.source,
        ).toBe(
          "BICANH",
        );

      },
    );
    it(
      "routes natural-language evidence request through autonomous evidence work",
      async () => {

       await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
  undefined,
  undefined,
  undefined,
  testRealityProofVerificationProvider,
);


        const channel =
          new CouncilConsultationChannel(undefined, testRealityProofVerificationProvider);


        channel.register();


        const securityContext =
          createCouncilConsultationTestSecurityContext();


        const result =
          await queryBus.executeAsync<CouncilConsultationChannelResponse>({

            name:
              COUNCIL_BICANH_CONSULTATION_QUERY,

            payload: {

              requester:
                "council.member.01",

              question:
                "HÃ£y cung cáº¥p báº±ng chá»©ng hiá»‡n táº¡i.",

              kind:
                "HOW",

              securityContext,

            },

          });


        expect(
          result.accepted,
        ).toBe(true);


        expect(
          result.security.allowed,
        ).toBe(true);


        expect(
          result.consultation.source,
        ).toBe(
          "BICANH",
        );


        expect(
          result.consultation.references,
        ).toContain(
          "COUNCIL_AUTONOMOUS_EVIDENCE_WORK",
        );


        expect(
          result.consultation.references,
        ).toContain(
          "COUNCIL_DECISION_CONTEXT",
        );


        expect(
          result.consultation.grounding.grounded,
        ).toBe(true);


        expect(
          result.consultation.answer,
        ).toContain(
          "AUTONOMOUS LIVE EVIDENCE WORK",
        );

      },
    );

    it(
      "forwards resource through the live council consultation channel",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const channel = new CouncilConsultationChannel(
  undefined,
  testRealityProofVerificationProvider,
);


        channel.register();


        const securityContext =
          createCouncilConsultationTestSecurityContext();


        const resource =
          "http://localhost:5173/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt";


        const result =
          await queryBus.executeAsync<CouncilConsultationChannelResponse>({

            name:
              COUNCIL_BICANH_CONSULTATION_QUERY,

            payload: {

              requester:
                "council.member.resource",

              question:
                "HÃ£y láº¥y evidence tá»« resource Ä‘Æ°á»£c chá»‰ Ä‘á»‹nh.",

              kind:
                "EVIDENCE",

              resource,

              securityContext,

            },

          });


        expect(
          result,
        ).toBeDefined();


        expect(
          result.accepted,
        ).toBe(true);


        expect(
          result.security.allowed,
        ).toBe(true);


        expect(
          result.security.capability,
        ).toBe(
          "EVIDENCE_READ",
        );


        expect(
          result.consultation.source,
        ).toBe(
          "BICANH",
        );


        expect(
          result.consultation.answer,
        ).toContain(
          resource,
        );


        expect(
          result.consultation.references,
        ).toContain(
          "GET_FILE_EVIDENCE",
        );


        expect(
          result.consultation.grounding.grounded,
        ).toBe(true);

      },
    );


    it(
      "returns grounded consultation",
      async () => {
await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
  undefined,
  undefined,
  undefined,
  testRealityProofVerificationProvider,
);

        const channel = new CouncilConsultationChannel(
  undefined,
  testRealityProofVerificationProvider,
);


        const securityContext =
          createCouncilConsultationTestSecurityContext();


        const result =
          await channel.ask({

            requester:
              "council.member.02",

            question:
              "Báº±ng chá»©ng á»Ÿ Ä‘Ã¢u?",

            kind:
              "EVIDENCE",

            securityContext,

          });


        expect(
          result.accepted,
        ).toBe(true);


        expect(
          result.security.allowed,
        ).toBe(true);


        expect(
          result.consultation.grounding.grounded,
        ).toBe(true);


        expect(
          result.consultation.references.length,
        ).toBeGreaterThan(0);

      },
    );


    it(
      "denies a context without EVIDENCE_READ",
      async () => {

        await bootCommunication();


        const context =
          createCouncilConsultationTestSecurityContext();


        context.authorization.capabilities =
          [];


        const channel =
          new CouncilConsultationChannel();


        const result =
          await channel.ask({

            requester:
              "council.member.03",

            question:
              "Evidence á»Ÿ Ä‘Ã¢u?",

            kind:
              "EVIDENCE",

            securityContext:
              context,

          });


        expect(
          result.accepted,
        ).toBe(false);


        expect(
          result.security.allowed,
        ).toBe(false);


        expect(
          result.security.reason,
        ).toContain(
          "capability",
        );

      },
    );

  },
);

