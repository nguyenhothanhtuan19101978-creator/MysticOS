import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilKnowledgeDecisionContextProjector,
} from "../CouncilKnowledgeDecisionContextProjector";

import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../../bridge/CouncilKnowledgeGraphBridgeContract";
import type {
  SecurityEnforcementResult,
} from "../../../../security/enforcement/SecurityEnforcementTypes";


function createAllowedKnowledgeSecurity():
  SecurityEnforcementResult {

  return {
    allowed: true,
    reason: "Knowledge read permitted",
    capability: "KNOWLEDGE_READ",
    resource: "bicanh.knowledge",
    contextId: "ctx-knowledge-projector-test",
    identityId: "council.projector-test",
    timestamp: Date.now(),
    stage: "CAPABILITY",
  };
}


function createDeniedKnowledgeSecurity():
  SecurityEnforcementResult {

  return {
    allowed: false,
    reason: "KNOWLEDGE_READ capability denied",
    capability: "KNOWLEDGE_READ",
    resource: "bicanh.knowledge",
    contextId: "ctx-unauthorized-projector-test",
    identityId: "unauthorized.projector-test",
    timestamp: Date.now(),
    stage: "CAPABILITY",
  };
}


describe(
  "MCK-BI-CANH-CONSULTATION-016.4 — Knowledge Graph → Decision Context",
  () => {

    it(
      "projects governed graph data into Council decision context",
      () => {

        const projector =
          new CouncilKnowledgeDecisionContextProjector();

        const queriedAt =
          "2026-09-01T13:00:00.000Z";

        const result:
          CouncilKnowledgeGraphBridgeResponse = {

          found:
            true,

          nodes: [

            {
              id:
                "member:member-0164",

              kind:
                "member",

              label:
                "member-0164",
            },

            {
              id:
                "question:decision-0164",

              kind:
                "question",

              label:
                "What is the dashboard state?",
            },

            {
              id:
                "decision:decision-0164",

              kind:
                "decision",

              label:
                "Dashboard is online.",
            },

            {
              id:
                "evidence:decision-0164:dashboard",

              kind:
                "evidence",

              label:
                "dashboard-evidence",
            },

          ],

          relations: [

            {
              from:
                "member:member-0164",

              to:
                "question:decision-0164",

              kind:
                "ASKED",
            },

            {
              from:
                "question:decision-0164",

              to:
                "decision:decision-0164",

              kind:
                "ANSWERED_BY",
            },

            {
              from:
                "decision:decision-0164",

              to:
                "evidence:decision-0164:dashboard",

              kind:
                "SUPPORTED_BY",
            },

          ],

          queriedAt,

          security:
  createAllowedKnowledgeSecurity(),

        };

        const context =
          projector.project(
            "COUNCIL",
            "dashboard",
            result,
          );


        expect(
          context.kind,
        ).toBe(
          "COUNCIL_KNOWLEDGE_GRAPH_DECISION_CONTEXT",
        );


        expect(
          context.requester,
        ).toBe(
          "COUNCIL",
        );


        expect(
          context.query,
        ).toBe(
          "dashboard",
        );


        expect(
          context.found,
        ).toBe(
          true,
        );


        expect(
          context.nodes.some(
            node =>
              node.id ===
              "member:member-0164",
          ),
        ).toBe(true);


        expect(
          context.nodes.some(
            node =>
              node.id ===
              "decision:decision-0164",
          ),
        ).toBe(true);


        expect(
          context.nodes.some(
            node =>
              node.id ===
              "evidence:decision-0164:dashboard",
          ),
        ).toBe(true);


        expect(
          context.relations.some(
            relation =>
              relation.kind ===
              "SUPPORTED_BY",
          ),
        ).toBe(true);


        expect(
          context.queriedAt,
        ).toBe(
          queriedAt,
        );


        expect(
          context.security.allowed,
        ).toBe(true);


        expect(
          context.security.capability,
        ).toBe(
          "KNOWLEDGE_READ",
        );


        /*
         * Graph projection must never manufacture
         * a Council decision.
         */

        expect(
          context.decisionReady,
        ).toBe(false);

      },
    );


    it(
      "preserves a governed denial without exposing graph data",
      () => {

        const projector =
          new CouncilKnowledgeDecisionContextProjector();

        const result:
          CouncilKnowledgeGraphBridgeResponse = {

          found:
            false,

          nodes:
            [],

          relations:
            [],

          queriedAt:
            "2026-09-01T13:01:00.000Z",

          security:
  createDeniedKnowledgeSecurity(),

        };


        const context =
          projector.project(
            "UNAUTHORIZED",
            "dashboard",
            result,
          );


        expect(
          context.found,
        ).toBe(false);


        expect(
          context.nodes,
        ).toEqual([]);


        expect(
          context.relations,
        ).toEqual([]);


        expect(
          context.security.allowed,
        ).toBe(false);


        expect(
          context.decisionReady,
        ).toBe(false);

      },
    );

  },
);
