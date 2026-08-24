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

import {
  COUNCIL_BICANH_CONSULTATION_QUERY,
} from "../CouncilConsultationChannelContract";

describe(
  "MCK-BI-CANH-CONSULTATION-010",
  () => {
    it(
      "activates the live council consultation channel",
      () => {
        const channel =
          new CouncilConsultationChannel();

        channel.register();

        const result =
          queryBus.execute({
            name:
              COUNCIL_BICANH_CONSULTATION_QUERY,

            payload: {
              requester:
                "council.member.010",

              question:
                "How do I obtain evidence from Bí Cảnh?",

              kind:
                "HOW",
            },
          });

        expect(result).toBeDefined();

        const response =
          result as {
            channel: string;
            accepted: boolean;
            requester: string;
            consultation: {
              source: string;
            };
          };

        expect(
          response.channel,
        ).toBe(
          "COUNCIL_BICANH_CONSULTATION",
        );

        expect(
          response.accepted,
        ).toBe(true);

        expect(
          response.requester,
        ).toBe(
          "council.member.010",
        );

        expect(
          response.consultation.source,
        ).toBe(
          "BICANH",
        );
      },
    );
  },
);