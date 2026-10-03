import { describe, expect, it, beforeEach } from "vitest";

import { createCouncilSecurityContext } from "../../../src/core/security/context/CouncilSecurityContext";
import { securityContextManager } from "../../../src/core/security/context/SecurityContextManager";
import { councilAutonomousActivation } from "../../../src/core/council/work/CouncilAutonomousActivation";
import { RecommendationRunner } from "./RecommendationRunner";
import { bootCommunication } from "../../../src/core/kernel/boot/bootCommunication";
import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../src/core/bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
describe("Recommendation autonomous integration", () => {
  beforeEach(() => {
    securityContextManager.clearContext();
  });

  it("feeds RecommendationRunner from autonomous Council Work Decision Context", async () => {
    await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);
    const context = createCouncilSecurityContext();
    securityContextManager.setContext(context);

    const activation =
      await councilAutonomousActivation.activate({
        requester: "COUNCIL-RECOMMENDATION",
        workId: "COUNCIL-RECOMMENDATION-001",
        objective: "Assess current Council system health.",
        question: "Assess current Council system health.",
        checkpoint: "COUNCIL-RECOMMENDATION-001",
        resource:
          "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
        securityContext: context,
        maxIterations: 3,
      });

    expect(activation.activated).toBe(true);
    expect(activation.result).not.toBeNull();

    const workResult = activation.result!;

    expect(workResult.status).toBe("COMPLETED");
    expect(workResult.finalResponse?.decisionContext).toBeDefined();
    expect(workResult.finalResponse?.decisionContext?.kind)
      .toBe("COUNCIL_DECISION_CONTEXT");

    const result =
      await new RecommendationRunner().run(workResult);

    expect(result.evidence.source)
      .toBe("COUNCIL_WORK_DECISION_CONTEXT");

    expect(result.evidence.evidence.kind)
      .toBe("COUNCIL_DECISION_CONTEXT");
  });
});
