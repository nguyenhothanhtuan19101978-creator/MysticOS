/**
 * MysticOS Council Recommendation Command
 *
 * MXA-AUTO-002.B.2
 *
 * Canonical flow:
 * bootCommunication
 *   -> Council Autonomous Activation
 *   -> autonomous evidence acquisition
 *   -> Council Work Decision Context
 *   -> RecommendationRunner
 */

import { bootCommunication } from "../../src/core/kernel/boot/bootCommunication";
import { createCouncilSecurityContext } from "../../src/core/security/context/CouncilSecurityContext";
import { securityContextManager } from "../../src/core/security/context/SecurityContextManager";
import { councilAutonomousActivation } from "../../src/core/council/work/CouncilAutonomousActivation";
import { RecommendationRunner } from "./recommendation/RecommendationRunner";

async function main() {
  await bootCommunication();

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

  if (!activation.activated || !activation.result) {
    throw new Error("Council recommendation work did not activate");
  }

  const result =
    await new RecommendationRunner().run(activation.result);

  console.log("?? MysticOS Council Recommendation");
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
