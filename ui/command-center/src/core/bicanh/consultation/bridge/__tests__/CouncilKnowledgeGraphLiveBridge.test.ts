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
  CouncilKnowledgeGraph,
} from "../../graph/CouncilKnowledgeGraph";

import {
  CouncilKnowledgeGraphLiveBridge,
} from "../CouncilKnowledgeGraphLiveBridge";

import {
  COUNCIL_KNOWLEDGE_QUERY,
} from "../CouncilKnowledgeGraphBridgeContract";

import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../CouncilKnowledgeGraphBridgeContract";

import type {
  SecurityContext,
} from "../../../../security/context/SecurityContextTypes";


/*
 * ============================================================
 * TEST SECURITY CONTEXT
 *
 * This helper intentionally keeps the test context local to
 * the bridge test.
 *
 * The production bridge remains responsible for enforcing
 * security through securityEnforcementChain.
 * ============================================================
 */

function createKnowledgeReadSecurityContext():
  SecurityContext {

  const now =
    Date.now();

  return {

    contextId:
      "ctx-council-knowledge-test",

    identity: {

      id:
        "council.member.knowledge-test",

      type:
        "COUNCIL",

      name:
        "Council Knowledge Test",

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
        "session-council-knowledge-test",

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
      "ctx-unauthorized-knowledge-test",

    identity: {

      id:
        "unauthorized.knowledge-test",

      type:
        "EXTERNAL",

      name:
        "Unauthorized Knowledge Test",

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
        "session-unauthorized-knowledge-test",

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
  "Council Knowledge Graph Live Bridge",
  () => {

    let graph:
      CouncilKnowledgeGraph;


    beforeEach(
      () => {

        graph =
          new CouncilKnowledgeGraph();


        graph.addNode({

          id:
            "decision:001",

          kind:
            "decision",

          label:
            "Evidence pipeline verified",

        });


        graph.addNode({

          id:
            "evidence:001",

          kind:
            "evidence",

          label:
            "src/core/bicanh/evidence/",

        });


        graph.addRelation({

          from:
            "decision:001",

          to:
            "evidence:001",

          kind:
            "SUPPORTED_BY",

        });


        new CouncilKnowledgeGraphLiveBridge(
          graph,
        ).register();

      },
    );


    it(
      "answers through the existing query bus",
      () => {

        const result =
          queryBus.execute<CouncilKnowledgeGraphBridgeResponse>({

            name:
              COUNCIL_KNOWLEDGE_QUERY,

            payload: {

              requester:
                "COUNCIL",

              query:
                "Evidence",

              securityContext:
                createKnowledgeReadSecurityContext(),

            },

          });


        expect(
          result,
        ).toBeDefined();


        expect(
          result.found,
        ).toBe(true);


        expect(
          result.nodes.length,
        ).toBeGreaterThan(0);


        expect(
          result.relations.some(
            (relation) =>
              relation.kind ===
              "SUPPORTED_BY",
          ),
        ).toBe(true);


        expect(
          result.security.allowed,
        ).toBe(true);


        expect(
          result.security.capability,
        ).toBe(
          "KNOWLEDGE_READ",
        );

      },
    );


    it(
      "allows a direct governed bridge query",
      () => {

        const bridge =
          new CouncilKnowledgeGraphLiveBridge(
            graph,
          );


        const result =
          bridge.query({

            requester:
              "COUNCIL",

            query:
              "Evidence",

            securityContext:
              createKnowledgeReadSecurityContext(),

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
            (node) =>
              node.kind ===
              "decision",
          ),
        ).toBe(true);


        expect(
          result.nodes.some(
            (node) =>
              node.kind ===
              "evidence",
          ),
        ).toBe(true);


        expect(
          result.relations.some(
            (relation) =>
              relation.kind ===
              "SUPPORTED_BY",
          ),
        ).toBe(true);

      },
    );


    it(
      "denies a knowledge graph query without KNOWLEDGE_READ",
      () => {

        const bridge =
          new CouncilKnowledgeGraphLiveBridge(
            graph,
          );


        const result =
          bridge.query({

            requester:
              "UNAUTHORIZED",

            query:
              "Evidence",

            securityContext:
              createDeniedSecurityContext(),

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


    it(
      "denies a null security context",
      () => {

        const bridge =
          new CouncilKnowledgeGraphLiveBridge(
            graph,
          );


        const result =
          bridge.query({

            requester:
              "UNAUTHENTICATED",

            query:
              "Evidence",

            securityContext:
              null,

          });


        expect(
          result.security.allowed,
        ).toBe(false);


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


    it(
      "does not expose graph data when access is denied",
      () => {

        const bridge =
          new CouncilKnowledgeGraphLiveBridge(
            graph,
          );


        const result =
          bridge.query({

            requester:
              "UNAUTHORIZED",

            query:
              "Evidence",

            securityContext:
              createDeniedSecurityContext(),

          });


        expect(
          result.found,
        ).toBe(false);


        expect(
          result.nodes.length,
        ).toBe(0);


        expect(
          result.relations.length,
        ).toBe(0);


        expect(
          result.security.allowed,
        ).toBe(false);

      },
    );


    it(
      "preserves the query timestamp",
      () => {

        const bridge =
          new CouncilKnowledgeGraphLiveBridge(
            graph,
          );


        const result =
          bridge.query({

            requester:
              "COUNCIL",

            query:
              "Evidence",

            securityContext:
              createKnowledgeReadSecurityContext(),

          });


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
      "keeps the supported-by relation available through the bus",
      () => {

        const result =
          queryBus.execute<CouncilKnowledgeGraphBridgeResponse>({

            name:
              COUNCIL_KNOWLEDGE_QUERY,

            payload: {

              requester:
                "COUNCIL",

              query:
                "Evidence",

              securityContext:
                createKnowledgeReadSecurityContext(),

            },

          });


        const supportedBy =
          result.relations.find(
            (relation) =>
              relation.from ===
                "decision:001" &&
              relation.to ===
                "evidence:001" &&
              relation.kind ===
                "SUPPORTED_BY",
          );


        expect(
          supportedBy,
        ).toBeDefined();

      },
    );

  },
);