import {
  describe,
  it,
  expect,
  beforeEach,
} from "vitest";

import {
  queryBus,
} from "../../../communication";

import {
  COUNCIL_KNOWLEDGE_QUERY,
} from "../../../bicanh/consultation/bridge/CouncilKnowledgeGraphBridgeContract";

import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../../../bicanh/consultation/bridge/CouncilKnowledgeGraphBridgeContract";

import {
  CouncilDecisionMemoryStore,
} from "../../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import {
  CouncilChallengeDecisionMemoryIntegration,
} from "../../../bicanh/consultation/memory/CouncilChallengeDecisionMemoryIntegration";

import {
  CouncilKnowledgeGraphRuntime,
} from "../../../bicanh/consultation/runtime/CouncilKnowledgeGraphRuntime";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


function createKnowledgeReadSecurityContext():
  SecurityContext {

  const now =
    Date.now();

  return {

    contextId:
      "ctx-0164-allowed",

    identity: {

      id:
        "council.member.0164",

      type:
        "COUNCIL",

      name:
        "Council 016.4",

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
        "session-0164",

      status:
        "ACTIVE",

      createdAt:
        now,

      lastActiveAt:
        now,

    },

    authorization: {

      capabilities:[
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


describe(
  "MCK-COUNCIL-DECISION-MEMORY-GRAPH-016.4",
  () => {


    let memory:
      CouncilDecisionMemoryStore;


    beforeEach(
      () => {

        memory =
          new CouncilDecisionMemoryStore();


        /*
         * STEP 1
         * create decision memory
         */
        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );


        integration.record({

          memberId:
            "member-0164",


          question:
            "What is the dashboard state?",


          response: {

            challengeId:
              "challenge-0164-001",


            status:
              "ANSWERED",


            answer:
              "Dashboard is online.",


            evidence:[
              "dashboard-evidence-0164",
            ],


            createdAt:
              "2026-09-01T12:30:00.000Z",

          },

        });


        /*
         * STEP 2
         * activate knowledge graph boundary
         *
         * start() registers:
         * COUNCIL_KNOWLEDGE_QUERY
         */
        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );


        runtime.start();

      },
    );


    it(
      "persists council decision and exposes it through governed knowledge query",
      () => {


        /*
         * STEP 3
         * query governed knowledge graph
         */
        const result =
          queryBus.execute<CouncilKnowledgeGraphBridgeResponse>({
            
            name:
              COUNCIL_KNOWLEDGE_QUERY,


            payload: {

              requester:
                "COUNCIL",


              query:
                "Dashboard is online.",


              securityContext:
                createKnowledgeReadSecurityContext(),

            },

          });


        expect(
          result.security.allowed,
        )
        .toBe(true);


        expect(
          result.security.capability,
        )
        .toBe(
          "KNOWLEDGE_READ",
        );


        expect(
          result.found,
        )
        .toBe(true);


        expect(
          result.nodes.some(
            node =>
              node.kind === "decision" &&
              node.label === "Dashboard is online.",
          ),
        )
        .toBe(true);


        expect(
          result.relations.some(
            relation =>
              relation.kind === "SUPPORTED_BY",
          ),
        )
        .toBe(true);


      },
    );


  },
);