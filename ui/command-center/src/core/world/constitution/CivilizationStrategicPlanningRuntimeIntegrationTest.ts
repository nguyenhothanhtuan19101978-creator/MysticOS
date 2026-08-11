import {
  CivilizationStrategicPlanningRuntimeAdapter
} from "./CivilizationStrategicPlanningRuntimeAdapter";

const adapter =
  new CivilizationStrategicPlanningRuntimeAdapter();

const result =
  adapter.evaluate(
    "CIV-001",
    "OBJ-126",
    "Civilization Strategic Coordination",
    "Validate governed strategic planning runtime integration.",
    "MCK-126 runtime integration verification.",
    ["EVIDENCE-126"]
  );

console.log(JSON.stringify({
  success:
    result.governance.decision === "ALLOW",
  governanceDecision:
    result.governance.decision,
  evidenceCount:
    result.plan.evidenceIds.length,
  planId:
    result.plan.planId
}));
