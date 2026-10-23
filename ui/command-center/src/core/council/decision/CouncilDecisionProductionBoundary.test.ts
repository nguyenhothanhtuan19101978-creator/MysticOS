import { describe, expect, it } from "vitest";

import type {
  CouncilAuthorizedDecisionHandoff,
} from "../work/CouncilAuthorizedDecisionHandoffContract";

import {
  CouncilDecisionActor,
} from "../decision/CouncilDecisionActor";

import type {
  CouncilDecisionAnswerProvider,
} from "../decision/CouncilDecisionAnswerProviderContract";

import {
  CouncilDecisionProducer,
} from "../decision/CouncilDecisionProducer";


function createAuthorizedHandoff():
  CouncilAuthorizedDecisionHandoff {

  return {
    kind:
      "COUNCIL_AUTHORIZED_DECISION_HANDOFF",

    decisionRequest: {
      requester:
        "council.test",
      question:
        "What is the explicit Council decision?",
      reason:
        "Decision context is ready.",
    },

    decisionContext:
      {} as CouncilAuthorizedDecisionHandoff["decisionContext"],

    evidenceAuthority:
      {} as CouncilAuthorizedDecisionHandoff["evidenceAuthority"],

    authorization: {
      state:
        "AUTHORIZED",
      authorized:
        true,
      reason:
        "Authorized for Council decision.",
    },

    handedOffAt:
      new Date().toISOString(),
  };
}


describe(
  "Council Decision production boundary",
  () => {

    it(
      "carries an explicit Council answer into CouncilDecisionOutcome",
      () => {

        const answerProvider:
          CouncilDecisionAnswerProvider = {
            answer() {
              return "EXPLICIT COUNCIL ANSWER";
            },
          };

        const actor =
          new CouncilDecisionActor(
            answerProvider,
          );

        const producer =
          new CouncilDecisionProducer();

        const handoff =
          createAuthorizedHandoff();

        const actorResult =
          actor.decide(
            handoff,
          );

        const outcome =
          producer.produce({
            handoff,
            answer:
              actorResult.answer,
          });

        expect(
          actorResult.answer,
        ).toBe(
          "EXPLICIT COUNCIL ANSWER",
        );

        expect(
          outcome.status,
        ).toBe(
          "DECIDED",
        );

        expect(
          outcome.answer,
        ).toBe(
          "EXPLICIT COUNCIL ANSWER",
        );

        expect(
          outcome.requester,
        ).toBe(
          handoff.decisionRequest.requester,
        );

        expect(
          outcome.question,
        ).toBe(
          handoff.decisionRequest.question,
        );

        expect(
          outcome.decisionId,
        ).toMatch(
          /^council-decision-/,
        );

      },
    );


    it(
      "does not allow a blocked handoff to reach the decision producer",
      () => {

        const answerProvider:
          CouncilDecisionAnswerProvider = {
            answer() {
              return "SHOULD NOT BE CALLED";
            },
          };

        const actor =
          new CouncilDecisionActor(
            answerProvider,
          );

        const producer =
          new CouncilDecisionProducer();

        const handoff =
          createAuthorizedHandoff();

        const blockedHandoff:
          CouncilAuthorizedDecisionHandoff = {
            ...handoff,

            authorization: {
              state:
                "BLOCKED",
              authorized:
                false,
              reason:
                "Blocked for test.",
            },
          };

        expect(
          () =>
            actor.decide(
              blockedHandoff,
            ),
        ).toThrow(
          "CouncilDecisionActor requires AUTHORIZED handoff",
        );

        expect(
          () =>
            producer.produce({
              handoff:
                blockedHandoff,
              answer:
                "SHOULD NOT BE ACCEPTED",
            }),
        ).toThrow(
          "CouncilDecisionProducer requires AUTHORIZED handoff",
        );

      },
    );


    it(
      "does not infer a decision answer from readiness or authorization",
      () => {

        const handoff =
          createAuthorizedHandoff();

        const producer =
          new CouncilDecisionProducer();

        expect(
          () =>
            producer.produce({
              handoff,
              answer:
                "",
            }),
        ).toThrow(
          "CouncilDecisionProducer requires explicit Council answer",
        );

      },
    );

  },
);
