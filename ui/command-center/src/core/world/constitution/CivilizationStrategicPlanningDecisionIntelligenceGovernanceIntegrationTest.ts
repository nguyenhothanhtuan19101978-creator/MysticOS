import {
  CivilizationStrategicPlanningDecisionEvidenceAdapter
} from "./CivilizationStrategicPlanningDecisionEvidenceAdapter";

import {
  DefaultDecisionEvidencePatternAnalyzer
} from "../../../core/agent/decision/evidence/intelligence/DefaultDecisionEvidencePatternAnalyzer";

import {
  DefaultDecisionEvidenceConfidenceAdapter
} from "../../../core/agent/decision/evidence/intelligence/DefaultDecisionEvidenceConfidenceAdapter";

import {
  DecisionRuntimeIntelligenceService
} from "../../../core/agent/decision/evidence/intelligence/DecisionRuntimeIntelligenceService";

import {
  CivilizationStrategicPlanningGovernanceBoundary
} from "./CivilizationStrategicPlanningGovernanceBoundary";

const plan = {
  planId: "CSP-126-17",
  context: {
    civilizationId: "CIV-001",
    knowledgeContextIds: [],
    memoryContextIds: [],
    createdAt: Date.now()
  },
  objective: {
    objectiveId: "OBJ-126-17",
    title: "Governed Strategic Coordination",
    description: "Validate governed strategic planning.",
    priority: "HIGH" as const
  },
  status: "PROPOSED" as const,
  rationale: "Decision intelligence supports planning assessment.",
  evidenceIds: ["EVIDENCE-126-17"],
  createdAt: Date.now(),
  updatedAt: Date.now()
};

const evidenceAdapter =
  new CivilizationStrategicPlanningDecisionEvidenceAdapter();

const intelligence =
  new DecisionRuntimeIntelligenceService(
    new DefaultDecisionEvidencePatternAnalyzer(),
    new DefaultDecisionEvidenceConfidenceAdapter()
  );

const governance =
  new CivilizationStrategicPlanningGovernanceBoundary();

const evidence =
  evidenceAdapter.toDecisionEvidence({
    evidenceId: "EVIDENCE-126-17",
    source: "CIVILIZATION_MEMORY",
    summary: "Planning evidence available.",
    confidence: 0.9,
    createdAt: Date.now()
  });

const signal =
  intelligence.process({
    id: evidence.id,
    timestamp: evidence.timestamp,
    payload: evidence.payload
  });

const result =
  governance.evaluate(plan);

console.log(JSON.stringify({
  success:
    result.decision === "ALLOW" &&
    signal.level === "medium",
  governanceDecision:
    result.decision,
  intelligenceLevel:
    signal.level,
  advisoryOnly:
    true
}));
