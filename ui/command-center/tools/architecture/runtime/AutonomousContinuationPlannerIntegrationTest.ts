import { AutonomousContinuationPlanner } from "../../../src/core/agent/continuation/AutonomousContinuationPlanner";
import { ReflectionContinuationBridge } from "../../../src/core/agent/continuation/ReflectionContinuationBridge";
import { ContinuationMemoryEvidenceAdapter } from "../../../src/core/agent/continuation/ContinuationMemoryEvidenceAdapter";

const planner =
  new AutonomousContinuationPlanner();

const bridge =
  new ReflectionContinuationBridge(planner);

const adapter =
  new ContinuationMemoryEvidenceAdapter();

const plan =
  bridge.analyze({
    task: "MCK-AUTO-021.2",
    score: 0.8,
    insight:
      "Need stronger continuation intelligence",
    recommendation:
      "Connect planner with runtime decision layer"
  });

const evidence =
  adapter.createEvidence(plan);

const result = {
  success:
    Boolean(plan.id) &&
    Boolean(evidence.id) &&
    evidence.requiresFounderApproval === true,

  plan,
  evidence
};

console.log(
  JSON.stringify(
    result,
    null,
    2
  )
);

if (!result.success) {
  process.exit(1);
}