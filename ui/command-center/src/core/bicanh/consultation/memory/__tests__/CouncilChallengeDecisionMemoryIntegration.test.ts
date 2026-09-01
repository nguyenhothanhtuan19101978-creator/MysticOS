import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilChallengeDecisionMemoryIntegration,
} from "../CouncilChallengeDecisionMemoryIntegration";

import {
  CouncilDecisionMemoryStore,
} from "../CouncilDecisionMemoryStore";

describe(
  "MCK-BI-CANH-CONSULTATION-016.2 — Challenge → Decision Memory",
  () => {
    it(
      "records an answered challenge into decision memory",
      () => {
        const memory =
          new CouncilDecisionMemoryStore();

        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );

        const result =
          integration.record({
            memberId: "member-001",
            question:
              "What is the current dashboard state?",
            response: {
              challengeId: "challenge-101",
              status: "ANSWERED",
              answer:
                "The dashboard is online.",
              evidence: [
                "MCK-UI-REALITY-REFINEMENT-001-search.txt",
              ],
              createdAt:
                "2026-09-01T12:10:00.000Z",
            },
          });

        expect(result).not.toBeNull();

        expect(result?.status)
          .toBe("ANSWERED");

        expect(memory.all())
          .toHaveLength(1);

        expect(memory.all()[0])
          .toEqual(result);
      },
    );

    it(
      "does not persist rejected challenges",
      () => {
        const memory =
          new CouncilDecisionMemoryStore();

        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );

        const result =
          integration.record({
            memberId: "member-002",
            question:
              "Rejected challenge",
            response: {
              challengeId: "challenge-102",
              status: "REJECTED",
              answer: "Rejected.",
              evidence: [],
              createdAt:
                "2026-09-01T12:11:00.000Z",
            },
          });

        expect(result)
          .toBeNull();

        expect(memory.all())
          .toHaveLength(0);
      },
    );

    it(
      "keeps the decision memory independent from the source response array",
      () => {
        const memory =
          new CouncilDecisionMemoryStore();

        const integration =
          new CouncilChallengeDecisionMemoryIntegration(
            memory,
          );

        const evidence = [
          "evidence-a",
        ];

        const result =
          integration.record({
            memberId: "member-003",
            question:
              "Evidence ownership?",
            response: {
              challengeId: "challenge-103",
              status: "ANSWERED",
              answer: "Observed.",
              evidence,
              createdAt:
                "2026-09-01T12:12:00.000Z",
            },
          });

        expect(result).not.toBeNull();

        evidence.push(
          "evidence-b",
        );

        expect(
          memory.all()[0].evidence,
        ).toEqual([
          "evidence-a",
        ]);
      },
    );
  },
);