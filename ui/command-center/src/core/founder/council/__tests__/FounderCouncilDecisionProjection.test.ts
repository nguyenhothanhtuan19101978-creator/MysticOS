import { describe, expect, it } from "vitest";
import { FounderCouncilDecisionProjection } from "../FounderCouncilDecisionProjection";

describe("Founder Council Decision Projection", () => {
  it("projects council record into founder decision context", () => {
    const projection =
      new FounderCouncilDecisionProjection();

    const result = projection.project({
      question: "Should Founder UI activate Council?",
      answer: "Approved",
    } as unknown as Parameters<FounderCouncilDecisionProjection["project"]>[0]);

    expect(result.source)
      .toBe("COUNCIL");

    expect(result.decision)
      .toBe("Approved");
  });
});
