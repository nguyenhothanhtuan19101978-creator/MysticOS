import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilDecisionMemoryAdapter,
} from "../CouncilDecisionMemoryAdapter";

describe(
  "MCK-BI-CANH-CONSULTATION-016.2 — Council Decision Memory Adapter",
  () => {
    const adapter =
      new CouncilDecisionMemoryAdapter();

    it(
      "maps OPEN challenge to PROPOSED memory",
      () => {
        const result =
          adapter.adapt(
            "member-001",
            "What is the current state?",
            {
              challengeId: "challenge-001",
              status: "OPEN",
              answer: "Observed but incomplete.",
              evidence: ["evidence-001"],
              createdAt:
                "2026-09-01T12:00:00.000Z",
            },
          );

        expect(result).not.toBeNull();

        expect(result).toMatchObject({
          id: "decision-challenge-001",
          memberId: "member-001",
          question:
            "What is the current state?",
          answer:
            "Observed but incomplete.",
          evidence: ["evidence-001"],
          status: "PROPOSED",
          createdAt:
            "2026-09-01T12:00:00.000Z",
        });
      },
    );

    it(
      "preserves ANSWERED without upgrading it to VERIFIED",
      () => {
        const result =
          adapter.adapt(
            "member-001",
            "What was observed?",
            {
              challengeId: "challenge-002",
              status: "ANSWERED",
              answer: "The dashboard is online.",
              evidence: ["dashboard"],
              createdAt:
                "2026-09-01T12:01:00.000Z",
            },
          );

        expect(result).not.toBeNull();

        expect(result?.status)
          .toBe("ANSWERED");
      },
    );

    it(
      "preserves VERIFIED",
      () => {
        const result =
          adapter.adapt(
            "member-001",
            "Is the evidence verified?",
            {
              challengeId: "challenge-003",
              status: "VERIFIED",
              answer: "Yes.",
              evidence: ["verified-evidence"],
              createdAt:
                "2026-09-01T12:02:00.000Z",
            },
          );

        expect(result).not.toBeNull();

        expect(result?.status)
          .toBe("VERIFIED");
      },
    );

    it(
      "does not create decision memory for REJECTED",
      () => {
        const result =
          adapter.adapt(
            "member-001",
            "Rejected question",
            {
              challengeId: "challenge-004",
              status: "REJECTED",
              answer: "Rejected.",
              evidence: [],
              createdAt:
                "2026-09-01T12:03:00.000Z",
            },
          );

        expect(result)
          .toBeNull();
      },
    );

    it(
      "uses challenge identity for deterministic decision identity",
      () => {
        const result =
          adapter.adapt(
            "member-001",
            "Identity question",
            {
              challengeId: "challenge-stable",
              status: "ANSWERED",
              answer: "Answer",
              evidence: [],
              createdAt:
                "2026-09-01T12:04:00.000Z",
            },
          );

        expect(result?.id)
          .toBe(
            "decision-challenge-stable",
          );
      },
    );
  },
);