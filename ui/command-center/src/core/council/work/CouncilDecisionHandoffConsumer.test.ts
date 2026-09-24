import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilDecisionHandoffConsumer,
} from "./CouncilDecisionHandoffConsumer";

import type {
  CouncilAuthorizedDecisionHandoff,
} from "./CouncilAuthorizedDecisionHandoffContract";

describe(
  "CouncilDecisionHandoffConsumer",
  () => {

    const consumer =
      new CouncilDecisionHandoffConsumer();

    const handoff =
      {
        kind:
          "COUNCIL_AUTHORIZED_DECISION_HANDOFF",

        decisionRequest: {
          requester:
            "COUNCIL",

          question:
            "Explicit Council decision request",

          reason:
            "Explicit Council decision request reason",
        },

        decisionContext:
          {} as CouncilAuthorizedDecisionHandoff[
            "decisionContext"
          ],

        evidenceAuthority:
          {} as CouncilAuthorizedDecisionHandoff[
            "evidenceAuthority"
          ],

        authorization: {
          state:
            "AUTHORIZED",

          authorized:
            true,

          reason:
            "Council decision authorization granted",
        },

        handedOffAt:
          new Date().toISOString(),
      } as CouncilAuthorizedDecisionHandoff;

    it(
      "consumes an authorized handoff without transforming it into execution",
      () => {

        const result =
          consumer.consume(handoff);

        expect(result.kind)
          .toBe(
            "COUNCIL_DECISION_HANDOFF_CONSUMPTION",
          );

        expect(result.handoff)
          .toBe(handoff);

        expect(result.handoff.authorization.state)
          .toBe("AUTHORIZED");

        expect(result.handoff.authorization.authorized)
          .toBe(true);

        expect(result)
          .not
          .toHaveProperty("status");

        expect(result)
          .not
          .toHaveProperty("command");

        expect(result)
          .not
          .toHaveProperty("executionId");

      },
    );

    it(
      "rejects a blocked handoff",
      () => {

        const blocked =
          {
            ...handoff,

            authorization: {
              state:
                "BLOCKED",

              authorized:
                false,

              reason:
                "Decision authorization blocked",
            },
          } as CouncilAuthorizedDecisionHandoff;

        expect(() =>
          consumer.consume(blocked),
        ).toThrow(
          "Council decision handoff consumer requires authorized handoff",
        );

      },
    );

    it(
      "rejects an unauthorized handoff even when state is AUTHORIZED",
      () => {

        const inconsistent =
          {
            ...handoff,

            authorization: {
              state:
                "AUTHORIZED",

              authorized:
                false,

              reason:
                "Inconsistent authorization",
            },
          } as CouncilAuthorizedDecisionHandoff;

        expect(() =>
          consumer.consume(inconsistent),
        ).toThrow(
          "Council decision handoff consumer requires authorized handoff",
        );

      },
    );

    it(
      "does not create execution semantics",
      () => {

        const result =
          consumer.consume(handoff);

        expect(result.handoff)
          .not
          .toHaveProperty("command");

        expect(result.handoff)
          .not
          .toHaveProperty("executionId");

        expect(result.handoff)
          .not
          .toHaveProperty("status");

      },
    );

  },
);