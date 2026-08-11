import { CivilizationStrategicPlanningEvidenceAdapter } from "./CivilizationStrategicPlanningEvidenceAdapter";
import { CivilizationStrategicPlanningIntelligenceEngine } from "./CivilizationStrategicPlanningIntelligenceEngine";
import { CivilizationStrategicPlanningGovernanceBoundary } from "./CivilizationStrategicPlanningGovernanceBoundary";

const evidenceAdapter =
  new CivilizationStrategicPlanningEvidenceAdapter();

const intelligence =
  new CivilizationStrategicPlanningIntelligenceEngine();

const governance =
  new CivilizationStrategicPlanningGovernanceBoundary();

const context = evidenceAdapter.createContext(
  "CIV-001",
  ["KNOWLEDGE-001"],
  ["MEMORY-001"]
);

const evidence = evidenceAdapter.normalizeEvidence({
  evidenceId: "EVIDENCE-001",
  source: "CIVILIZATION_MEMORY",
  summary: "Strategic planning context available.",
  confidence: 0.9,
  createdAt: Date.now()
});

const plan = intelligence.proposePlan(
  context,
  {
    objectiveId: "OBJ-001",
    title: "Civilization Strategic Development",
    description: "Establish a governed strategic planning capability.",
    priority: "HIGH"
  },
  "Planning capability requires governed strategic coordination.",
  [evidence.evidenceId]
);

const result = governance.evaluate(plan);

console.log(JSON.stringify({
  success: result.decision === "ALLOW",
  planId: plan.planId,
  governanceDecision: result.decision
}));
