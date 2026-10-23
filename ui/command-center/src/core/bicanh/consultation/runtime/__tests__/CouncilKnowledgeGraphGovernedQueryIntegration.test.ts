import {
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../../communication";

import {
  CouncilChallengeDecisionMemoryIntegration,
} from "../../memory/CouncilChallengeDecisionMemoryIntegration";

import {
  CouncilDecisionMemoryStore,
} from "../../memory/CouncilDecisionMemoryStore";

import {
  CouncilKnowledgeGraphRuntime,
} from "../CouncilKnowledgeGraphRuntime";

import {
  COUNCIL_KNOWLEDGE_QUERY,
} from "../../bridge/CouncilKnowledgeGraphBridgeContract";

import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../../bridge/CouncilKnowledgeGraphBridgeContract";

import type {
  SecurityContext,
} from "../../../../security/context/SecurityContextTypes";


function createKnowledgeReadSecurityContext():
  SecurityContext {

  const now =
    Date.now();

  return {

    contextId:
      "ctx-0163-allowed",

    identity: {

      id:
        "council.member.0163",

      type:
        "COUNCIL",

      name:
        "Council 016.3",

      source:
        "TEST",

      verified:
        true,

      createdAt:
        now,

    },

    authentication: {

      status:
        "AUTHENTICATED",

      provider:
        "TEST",

      authenticatedAt:
        now,

    },

    session: {

      sessionId:
        "session-0163-allowed",

      status:
        "ACTIVE",

      createdAt:
        now,

      lastActiveAt:
        now,

    },

    authorization: {

      capabilities: [
        "KNOWLEDGE_READ",
      ],

    },

    evidence: {

      verificationId:
        null,

      evidenceIds:
        [],

    },

    status:
      "VALID",

    createdAt:
      now,

    updatedAt:
      now,

  };

}


function createDeniedSecurityContext():
  SecurityContext {

  const now =
    Date.now();

  return {

    contextId:
      "ctx-0163-denied",

    identity: {

      id:
        "external.0163",

      type:
        "EXTERNAL",

      name:
        "External 016.3",

      source:
        "TEST",

      verified:
        true,

      createdAt:
        now,

    },

    authentication: {

      status:
        "AUTHENTICATED",

      provider:
        "TEST",

      authenticatedAt:
        now,

    },

    session: {

      sessionId:
        "session-0163-denied",

      status:
        "ACTIVE",

      createdAt:
        now,

      lastActiveAt:
        now,

    },

    authorization: {

      capabilities:
        [],

    },

    evidence: {

      verificationId:
        null,

      evidenceIds:
        [],

    },

    status:
      "VALID",

    createdAt:
      now,

    updatedAt:
      now,

  };

}


describe(
  "MCK-BI-CANH-CONSULTATION-016.3 — Governed Knowledge Graph Query",
  () => {

    let memory:
      CouncilDecisionMemoryStore;


    beforeEach(
      () => {

        memory =
          new CouncilDecisionMemoryStore();

        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );

        integration.record({

          memberId:
            "member-0163",

          question:
            "What is the dashboard state?",

          response: {

            challengeId:
              "challenge-0163-001",

            status:
              "ANSWERED",

            answer:
              "Dashboard is online.",

            evidence: [
              "dashboard-evidence-0163",
            ],

            createdAt:
              "2026-09-01T12:30:00.000Z",

          },

        });


        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );


        runtime.start();

      },
    );


    it(
  "projects decision memory and returns it through the governed query bus",
  () => {

    const result =
      queryBus.execute<CouncilKnowledgeGraphBridgeResponse>({

        name:
          COUNCIL_KNOWLEDGE_QUERY,

        payload: {

          requester:
            "COUNCIL",

          query:
            "Dashboard is online",

          securityContext:
            createKnowledgeReadSecurityContext(),

        },

      });


    expect(
      result.security.allowed,
    ).toBe(true);


    expect(
      result.security.capability,
    ).toBe(
      "KNOWLEDGE_READ",
    );


    expect(
      result.found,
    ).toBe(true);


    expect(
      result.nodes.some(
        node =>
          node.id ===
          "decision:decision-challenge-0163-001",
      ),
    ).toBe(true);


    expect(
      result.nodes.some(
        node =>
          node.kind ===
            "decision" &&
          node.label ===
            "Dashboard is online.",
      ),
    ).toBe(true);


    expect(
      result.relations.some(
        relation =>
          relation.from ===
            "decision:decision-challenge-0163-001" &&
          relation.to ===
            "evidence:decision-challenge-0163-001:dashboard-evidence-0163" &&
          relation.kind ===
            "SUPPORTED_BY",
      ),
    ).toBe(true);


    expect(
      result.queriedAt,
    ).toBeTypeOf("string");


    expect(
      Number.isNaN(
        Date.parse(
          result.queriedAt,
        ),
      ),
    ).toBe(false);

  },
);

    it(
      "blocks the same knowledge query when KNOWLEDGE_READ is absent",
      () => {

        const result =
          queryBus.execute<CouncilKnowledgeGraphBridgeResponse>({

            name:
              COUNCIL_KNOWLEDGE_QUERY,

            payload: {

              requester:
                "UNAUTHORIZED",

              query:
                "Dashboard is online",

              securityContext:
                createDeniedSecurityContext(),

            },

          });


        expect(
          result.security.allowed,
        ).toBe(false);


        expect(
          result.security.capability,
        ).toBe(
          "KNOWLEDGE_READ",
        );


        expect(
          result.found,
        ).toBe(false);


        expect(
          result.nodes,
        ).toEqual([]);


        expect(
          result.relations,
        ).toEqual([]);

      },
    );

  },
);