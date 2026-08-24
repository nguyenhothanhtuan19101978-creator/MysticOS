import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";

import {
  CouncilConsultationChannel,
} from "../CouncilConsultationChannel";

import type {
  CouncilConsultationChannelResponse,
} from "../CouncilConsultationChannelContract";

import {
  COUNCIL_BICANH_CONSULTATION_QUERY,
} from "../CouncilConsultationChannelContract";



describe(
  "Council Live Consultation Channel",
  () => {
    it(
      "answers a council member through the live channel",
      () => {
        const channel =
          new CouncilConsultationChannel();

        channel.register();

        const result =
  queryBus.execute<CouncilConsultationChannelResponse>({
            name:
              COUNCIL_BICANH_CONSULTATION_QUERY,

            payload: {
              requester:
                "council.member.01",

              question:
                "Làm thế nào để lấy evidence từ Bí Cảnh?",

              kind:
                "HOW",
            },
          });

        expect(result).toBeDefined();

        expect(
          result.channel,
        ).toBe(
          "COUNCIL_BICANH_CONSULTATION",
        );

        expect(
          result.accepted,
        ).toBe(true);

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
      "returns grounded consultation",
      () => {
        const channel =
          new CouncilConsultationChannel();

        const result =
          channel.ask({
            requester:
              "council.member.02",

            question:
              "Bằng chứng ở đâu?",

            kind:
              "EVIDENCE",
          });

        expect(
          result.accepted,
        ).toBe(true);

        expect(
          result.consultation.grounding.grounded,
        ).toBe(true);

        expect(
          result.consultation.references.length,
        ).toBeGreaterThan(0);
      },
    );
  },
);