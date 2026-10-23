
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilChallengeDecisionMemoryIntegration,
} from "../../memory/CouncilChallengeDecisionMemoryIntegration";

import {
  CouncilDecisionMemoryStore,
} from "../../memory/CouncilDecisionMemoryStore";

import {
  CouncilKnowledgeGraphRuntime,
} from "../CouncilKnowledgeGraphRuntime";


describe(
  "MCK-BI-CANH-CONSULTATION-016.3 — Knowledge Graph Runtime Lifecycle",
  () => {

    it(
      "projects a recorded challenge decision into the knowledge graph",
      () => {

        const memory =
          new CouncilDecisionMemoryStore();

        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );

        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );

        integration.record({
          memberId:
            "member-graph",

          question:
            "What is the dashboard state?",

          response: {
            challengeId:
              "challenge-graph-001",

            status:
              "ANSWERED",

            answer:
              "Dashboard is online.",

            evidence: [
              "dashboard-evidence",
            ],

            createdAt:
              "2026-09-01T12:20:00.000Z",
          },
        });

        const graph =
          runtime.start();

        const nodes =
          graph.nodes();


        expect(
          nodes.some(
            node =>
              node.id ===
              "member:member-graph",
          ),
        ).toBe(true);


        expect(
          nodes.some(
            node =>
              node.id ===
              "question:decision-challenge-graph-001",
          ),
        ).toBe(true);


        expect(
          nodes.some(
            node =>
              node.id ===
              "decision:decision-challenge-graph-001",
          ),
        ).toBe(true);


        expect(
          nodes.some(
            node =>
              node.id ===
              "evidence:decision-challenge-graph-001:dashboard-evidence",
          ),
        ).toBe(true);

      },
    );


    it(
      "exposes the started graph through current()",
      () => {

        const memory =
          new CouncilDecisionMemoryStore();

        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );


        expect(
          runtime.current(),
        ).toBeNull();


        const graph =
          runtime.start();


        expect(
          runtime.current(),
        ).toBe(graph);

      },
    );


    it(
      "keeps the current graph stable across repeated start() calls",
      () => {

        const memory =
          new CouncilDecisionMemoryStore();

        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );


        const first =
          runtime.start();

        const second =
          runtime.start();


        expect(
          second,
        ).toBe(first);


        expect(
          runtime.current(),
        ).toBe(first);

      },
    );


    it(
      "refresh() rebuilds and replaces the current graph",
      () => {

        const memory =
          new CouncilDecisionMemoryStore();

        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );

        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );


        integration.record({
          memberId:
            "member-refresh",

          question:
            "What is the runtime state?",

          response: {
            challengeId:
              "challenge-refresh-001",

            status:
              "ANSWERED",

            answer:
              "Runtime is online.",

            evidence: [
              "runtime-evidence",
            ],

            createdAt:
              "2026-09-01T12:30:00.000Z",
          },
        });


        const first =
          runtime.start();


        const refreshed =
          runtime.refresh();


        expect(
          refreshed,
        ).not.toBe(first);


        expect(
          runtime.current(),
        ).toBe(refreshed);


        expect(
          refreshed.nodes(),
        ).toEqual(
          first.nodes(),
        );

      },
    );


    it(
      "refresh() projects newly recorded decisions into the replacement graph",
      () => {

        const memory =
          new CouncilDecisionMemoryStore();

        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );

        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );


        integration.record({
          memberId:
            "member-before-refresh",

          question:
            "What existed before refresh?",

          response: {
            challengeId:
              "challenge-before-refresh",

            status:
              "ANSWERED",

            answer:
              "Initial decision.",

            evidence: [
              "initial-evidence",
            ],

            createdAt:
              "2026-09-01T12:40:00.000Z",
          },
        });


        const first =
          runtime.start();


        expect(
          first.nodes().some(
            node =>
              node.id ===
              "decision:decision-challenge-before-refresh",
          ),
        ).toBe(true);


        integration.record({
          memberId:
            "member-after-refresh",

          question:
            "What was recorded after the first graph?",

          response: {
            challengeId:
              "challenge-after-refresh",

            status:
              "ANSWERED",

            answer:
              "New decision.",

            evidence: [
              "new-evidence",
            ],

            createdAt:
              "2026-09-01T12:50:00.000Z",
          },
        });


        const refreshed =
          runtime.refresh();


        expect(
          refreshed,
        ).not.toBe(first);


        expect(
          refreshed.nodes().some(
            node =>
              node.id ===
              "decision:decision-challenge-before-refresh",
          ),
        ).toBe(true);


        expect(
          refreshed.nodes().some(
            node =>
              node.id ===
              "decision:decision-challenge-after-refresh",
          ),
        ).toBe(true);

      },
    );

  },
);

