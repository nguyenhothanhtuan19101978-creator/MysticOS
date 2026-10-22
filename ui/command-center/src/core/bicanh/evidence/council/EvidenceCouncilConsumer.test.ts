import { describe, expect, it } from "vitest";

import { DefaultEvidenceCouncilConsumer } from "./EvidenceCouncilConsumer.js";

describe("EvidenceCouncilConsumption", () => {
  it("allows council to consume evidence", () => {
    const consumer = new DefaultEvidenceCouncilConsumer();

    const review = consumer.consume({
      visibleText: "MysticOS Reality",
    });

    expect(review.kind).toBe("EVIDENCE_COUNCIL_REVIEW");

    expect(review.accepted).toBe(true);
  });
});
