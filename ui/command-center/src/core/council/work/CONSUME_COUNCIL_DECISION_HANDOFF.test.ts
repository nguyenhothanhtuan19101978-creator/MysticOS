import {
  describe,
  expect,
  it,
} from "vitest";

import {
  bootCommunication,
} from "../../kernel/boot/bootCommunication";

import {
  queryBus,
} from "../../communication/queryBus";

import type {
  CouncilDecisionExecutionResult,
} from "../decision/CouncilDecisionExecution";

import type {
  CouncilAuthorizedDecisionHandoff,
} from "./CouncilAuthorizedDecisionHandoffContract";


describe(
  "CONSUME_COUNCIL_DECISION_HANDOFF",
  () => {

    it(
      "produces an explicit Council decision through production query ingress",
      async () => {

        await bootCommunication();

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


        const result =
          await queryBus.executeAsync<CouncilDecisionExecutionResult>(
            {
              name:
                "CONSUME_COUNCIL_DECISION_HANDOFF",

              payload: {
                handoff,

                answer:
                  "EXPLICIT COUNCIL ANSWER",
              },
            },
          );


        expect(
          result.outcome.status,
        ).toBe(
          "DECIDED",
        );


        expect(
          result.outcome.answer,
        ).toBe(
          "EXPLICIT COUNCIL ANSWER",
        );


        expect(
          result.outcome.requester,
        ).toBe(
          handoff.decisionRequest.requester,
        );


        expect(
          result.outcome.question,
        ).toBe(
          handoff.decisionRequest.question,
        );


        expect(
          result.outcome.decisionId,
        ).toMatch(
          /^council-decision-/,
        );


        expect(
          result.memoryRecord.id,
        ).toBe(
          result.outcome.decisionId,
        );


        expect(
          result.memoryRecord.memberId,
        ).toBe(
          handoff.decisionRequest.requester,
        );


        expect(
          result.memoryRecord.question,
        ).toBe(
          handoff.decisionRequest.question,
        );


        expect(
          result.memoryRecord.answer,
        ).toBe(
          "EXPLICIT COUNCIL ANSWER",
        );


        expect(
          result.memoryRecord.status,
        ).toBe(
          "ACCEPTED",
        );

      },
    );


    it(
      "does not consume a blocked handoff",
      async () => {

        await bootCommunication();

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
                "BLOCKED",

              authorized:
                false,

              reason:
                "Decision authorization blocked",
            },

            handedOffAt:
              new Date().toISOString(),
          } as CouncilAuthorizedDecisionHandoff;


        await expect(
          queryBus.executeAsync(
            {
              name:
                "CONSUME_COUNCIL_DECISION_HANDOFF",

              payload: {
                handoff,

                answer:
                  "SHOULD NOT BECOME A DECISION",
              },
            },
          ),
        ).rejects.toThrow(
          "Council decision handoff consumer requires authorized handoff",
        );

      },
    );


    it(
      "rejects missing handoff at the production ingress",
      async () => {

        await bootCommunication();


        await expect(
          queryBus.executeAsync(
            {
              name:
                "CONSUME_COUNCIL_DECISION_HANDOFF",

              payload: {},
            },
          ),
        ).rejects.toThrow(
          "CouncilDecisionExecution requires handoff",
        );

      },
    );


    it(
      "rejects an authorized handoff without an explicit Council answer",
      async () => {

        await bootCommunication();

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


        await expect(
          queryBus.executeAsync(
            {
              name:
                "CONSUME_COUNCIL_DECISION_HANDOFF",

              payload: {
                handoff,

                answer:
                  "",
              },
            },
          ),
        ).rejects.toThrow(
          "CouncilDecisionExecution requires explicit Council answer",
        );

      },
    );

  },
);