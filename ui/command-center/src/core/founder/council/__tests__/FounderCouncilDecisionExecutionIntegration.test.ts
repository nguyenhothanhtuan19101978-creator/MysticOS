import { describe, expect, it } from "vitest";

import { FounderCouncilRuntime } from "../FounderCouncilRuntime";

import {
  CouncilDecisionMemoryStore,
} from "../../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import {
  FounderCouncilDecisionProjection,
} from "../FounderCouncilDecisionProjection";


describe("Founder Council Decision Execution Integration", () => {

  it(
    "projects executed council decision into founder context",
    () => {

      const memory =
        new CouncilDecisionMemoryStore();


      memory.save({
        id: "decision-runtime-001",
        memberId: "COUNCIL",
        question:
          "Activate MysticOS founder council runtime?",
        answer:
          "Approved",
        evidence: [],
        status:
          "ACCEPTED",
        createdAt:
          new Date().toISOString(),
      });


      const founder =
        new FounderCouncilRuntime(
          memory,
        );


      founder.start();


      const context =
        founder.decisionContext(
          "Activate MysticOS",
        );


      expect(context)
        .toHaveLength(1);


      expect(context[0].decision)
        .toBe("Approved");


      expect(context[0].source)
        .toBe("COUNCIL");

    },
  );

});