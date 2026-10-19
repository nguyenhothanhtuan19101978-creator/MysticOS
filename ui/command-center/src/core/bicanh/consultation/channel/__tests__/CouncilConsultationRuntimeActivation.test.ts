import { describe, expect, it, beforeEach } from "vitest";

import { queryBus } from "../../../../communication";

import { bootCommunication } from "../../../../kernel/boot/bootCommunication";
import {
  createTestRealityProofVerificationProvider,
  prepareTestRealitySurface,
} from "../../../evidence/verification/__tests__/createTestRealityProofVerificationProvider";

import { CouncilConsultationChannel } from "../CouncilConsultationChannel";

import { COUNCIL_BICANH_CONSULTATION_QUERY } from "../CouncilConsultationChannelContract";

import { createCouncilConsultationTestSecurityContext } from "./CouncilConsultationSecurityTestContext";

import { NodeCouncilBicanhEvidenceFileProvider } from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe("MCK-BI-CANH-CONSULTATION-010", () => {
  beforeEach(async () => {
    prepareTestRealitySurface();
    await bootCommunication(
      new NodeCouncilBicanhEvidenceFileProvider(),
      undefined,
      undefined,
      undefined,
      createTestRealityProofVerificationProvider(),
    );
  });

  it("activates the live council consultation channel", async () => {
    const channel = new CouncilConsultationChannel(
      undefined,
      createTestRealityProofVerificationProvider(),
    );

    channel.register();

    const result = await queryBus.executeAsync({
      name: COUNCIL_BICANH_CONSULTATION_QUERY,

      payload: {
        requester: "council.member.010",

        question: "How do I obtain evidence from BÃ­ Cáº£nh?",

        kind: "HOW",

        securityContext: createCouncilConsultationTestSecurityContext(),
      },
    });

    expect(result).toBeDefined();

    const response = result as {
      channel: string;

      accepted: boolean;

      requester: string;

      consultation: {
        source: string;
      };

      security: {
        allowed: boolean;

        capability: string;
      };
    };

    expect(response.channel).toBe("COUNCIL_BICANH_CONSULTATION");

    expect(response.accepted).toBe(true);

    expect(response.security.allowed).toBe(true);

    expect(response.security.capability).toBe("EVIDENCE_READ");

    expect(response.requester).toBe("council.member.010");

    expect(response.consultation.source).toBe("BICANH");
  });
});
