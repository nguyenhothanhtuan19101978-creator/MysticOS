import { describe, expect, it } from "vitest";
import { CouncilDecisionDemandFormation } from "../CouncilDecisionDemandFormation";

describe("CouncilDecisionDemandFormation", () => {
  it("forms an explicit Council decision demand", () => {
    const formation = new CouncilDecisionDemandFormation();

    const result = formation.form({
      demandId: "DEMAND-001",
      requester: "TEST_REQUESTER",
      question: "Should Council approve the proposed action?",
      reason: "An explicit governance decision is required.",
    });

    expect(result.demand).toEqual({
      demandId: "DEMAND-001",
      requester: "TEST_REQUESTER",
      question: "Should Council approve the proposed action?",
      reason: "An explicit governance decision is required.",
    });
  });

  it("rejects missing requester", () => {
    const formation = new CouncilDecisionDemandFormation();

    expect(() =>
      formation.form({
        demandId: "DEMAND-001",
        requester: "",
        question: "Should Council approve the proposed action?",
        reason: "An explicit governance decision is required.",
      }),
    ).toThrow(
      "Council decision demand formation requires requester",
    );
  });

  it("rejects missing question", () => {
    const formation = new CouncilDecisionDemandFormation();

    expect(() =>
      formation.form({
        demandId: "DEMAND-001",
        requester: "TEST_REQUESTER",
        question: "",
        reason: "An explicit governance decision is required.",
      }),
    ).toThrow(
      "Council decision demand formation requires question",
    );
  });

  it("rejects missing reason", () => {
    const formation = new CouncilDecisionDemandFormation();

    expect(() =>
      formation.form({
        demandId: "DEMAND-001",
        requester: "TEST_REQUESTER",
        question: "Should Council approve the proposed action?",
        reason: "",
      }),
    ).toThrow(
      "Council decision demand formation requires reason",
    );
  });

  it("does not infer demand from decision readiness", () => {
    const formation = new CouncilDecisionDemandFormation();

    expect(() =>
      formation.form({
        demandId: "DEMAND-001",
        requester: "TEST_REQUESTER",
        question: "Should Council approve the proposed action?",
        reason: "",
      }),
    ).toThrow();
  });
});
