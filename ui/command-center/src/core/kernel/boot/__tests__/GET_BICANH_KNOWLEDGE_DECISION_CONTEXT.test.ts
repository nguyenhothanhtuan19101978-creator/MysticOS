import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../communication";

import {
  bootCommunication,
} from "../bootCommunication";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilKnowledgeDecisionContextResponse,
} from "../../../bicanh/consultation/graph/CouncilKnowledgeDecisionContextContract";


describe(
  "MCK-BI-CANH-CONSULTATION-016.5 — Council Knowledge Decision Context invocation",
  () => {

    it(
      "exposes the governed Council Knowledge Decision Context through the production QueryBus",
      async () => {

        await bootCommunication();

        const securityContext =
          createTestSecurityContext({
            authorization: {
              capabilities: [
                "EVIDENCE_READ",
                "KNOWLEDGE_READ",
              ],
            },
          });

        const result =
  queryBus.execute<CouncilKnowledgeDecisionContextResponse>({
            name:
              "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",

            payload: {
              requester:
                "COUNCIL-KNOWLEDGE-DECISION-CONTEXT-016.5-TEST",

              query:
                "Council knowledge decision context integration",

              securityContext,
            },
          });

        expect(result)
          .toBeDefined();

        expect(result.context)
          .toBeDefined();

        expect(result.context.kind)
          .toBe("COUNCIL_KNOWLEDGE_GRAPH_DECISION_CONTEXT");

        expect(result.context.requester)
          .toBe(
            "COUNCIL-KNOWLEDGE-DECISION-CONTEXT-016.5-TEST",
          );

        expect(result.context.query)
          .toBe(
            "Council knowledge decision context integration",
          );

        expect(result.context.security.allowed)
          .toBe(true);

        expect(result.context.security.capability)
          .toBe("KNOWLEDGE_READ");

        expect(result.context.decisionReady)
          .toBe(false);

        expect(result.context.nodes)
          .toBeDefined();

        expect(result.context.relations)
          .toBeDefined();

        expect(result.context.queriedAt)
          .toBeDefined();

        expect(result.context.createdAt)
          .toBeDefined();

      },
    );


    it(
      "rejects the official surface without request-scoped SecurityContext",
      async () => {

        await bootCommunication();

        expect(() =>
          queryBus.execute({
            name:
              "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",

            payload: {
              requester:
                "COUNCIL-KNOWLEDGE-DECISION-CONTEXT-016.5-SECURITY-TEST",

              query:
                "Knowledge decision context security boundary",
            },
          }),
        ).toThrow(
          "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT requires request-scoped SecurityContext",
        );

      },
    );

  },
);