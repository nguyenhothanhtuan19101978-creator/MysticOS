import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  CouncilChallengeProtocol,
} from "../CouncilChallengeProtocol";


describe(
  "Council Challenge Protocol",
  () => {

    it(
      "answers council challenge with evidence",
      async () => {

        await bootCommunication();

        const protocol =
          new CouncilChallengeProtocol();

        const response =
          await protocol.challenge({

            memberId:
              "COUNCIL_MEMBER_A",

            question:
              "Evidence nằm ở đâu?",

            type:
              "EVIDENCE",

            securityContext:
              createTestSecurityContext(),

          });

        expect(
          response.status,
        ).toBe(
          "ANSWERED",
        );

        expect(
          response.evidence.length,
        ).toBeGreaterThan(0);

      },
    );

  },
);