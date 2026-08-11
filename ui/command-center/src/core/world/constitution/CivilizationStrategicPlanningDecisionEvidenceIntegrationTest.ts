import {
  CivilizationStrategicPlanningDecisionEvidenceAdapter
} from "./CivilizationStrategicPlanningDecisionEvidenceAdapter";

const adapter =
  new CivilizationStrategicPlanningDecisionEvidenceAdapter();

const result =
  adapter.toDecisionEvidence({
    evidenceId: "EVIDENCE-126",
    source: "CIVILIZATION_MEMORY",
    summary: "Strategic planning context available.",
    confidence: 0.9,
    createdAt: Date.now()
  });

console.log(JSON.stringify({
  success:
    result.id === "EVIDENCE-126" &&
    result.source === "runtime" &&
    result.payload !== undefined,
  evidenceId:
    result.id,
  source:
    result.source
}));
