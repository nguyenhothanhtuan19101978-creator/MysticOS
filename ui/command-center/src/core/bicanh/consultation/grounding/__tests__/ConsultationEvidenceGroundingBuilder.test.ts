import { describe, expect, it } from "vitest";

import { ConsultationEvidenceGroundingBuilder } from "../ConsultationEvidenceGroundingBuilder";

describe("Consultation Evidence Grounding", () => {
  it("grounds consultation answer with references", () => {
    const builder = new ConsultationEvidenceGroundingBuilder();

    const grounding = builder.build([
      {
        kind: "FILE",

        reference: "src/core/bicanh/evidence/",

        description: "Evidence capability",
      },
    ]);

    expect(grounding.grounded).toBe(true);

    expect(grounding.references.length).toBe(1);
  });
});
