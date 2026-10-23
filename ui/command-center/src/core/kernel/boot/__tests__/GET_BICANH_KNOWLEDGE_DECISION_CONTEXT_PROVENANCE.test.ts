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
  CouncilKnowledgeDecisionContextProvenance,
} from "../../../bicanh/consultation/graph/CouncilKnowledgeDecisionContextProvenanceContract";


describe(
  "MCK-BI-CANH-CONSULTATION-016.6 — Council Knowledge Decision Context Provenance",
  () => {


    it(
      "exposes governed knowledge decision context provenance through production QueryBus",
      async () => {

        await bootCommunication();


        const securityContext =
          createTestSecurityContext({
            authorization: {
              capabilities: [
                "KNOWLEDGE_READ",
              ],
            },
          });


        const result =
          await queryBus.executeAsync<CouncilKnowledgeDecisionContextProvenance>({
            name:
              "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE",

            payload: {

              requester:
                "COUNCIL-KNOWLEDGE-PROVENANCE-016.6-TEST",

              query:
                "Council knowledge decision provenance",

              securityContext,

            },

          });


        expect(result)
          .toBeDefined();


        expect(result!.kind)
          .toBe(
            "COUNCIL_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE",
          );


        expect(result!.requester)
          .toBe(
            "COUNCIL-KNOWLEDGE-PROVENANCE-016.6-TEST",
          );


        expect(result!.contextKind)
          .toBe(
            "COUNCIL_KNOWLEDGE_GRAPH_DECISION_CONTEXT",
          );


        expect(result!.decisionReady)
          .toBe(false);


        expect(result!.nodesProjected)
          .toBeDefined();


        expect(result!.relationsProjected)
          .toBeDefined();


        expect(result!.sources)
          .toContain(
            "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",
          );


        expect(result!.createdAt)
          .toBeDefined();

      },
    );



    it(
      "rejects provenance surface without request-scoped SecurityContext",
      async () => {

        await bootCommunication();


        await expect(
          queryBus.executeAsync({
            name:
              "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE",

            payload: {

              requester:
                "COUNCIL-KNOWLEDGE-PROVENANCE-SECURITY-016.6-TEST",

              query:
                "missing security",

            },

          }),
        )
        .rejects
        .toThrow();

      },
    );

  },
);