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

const planningAdapter =
  new CivilizationStrategicPlanningDecisionEvidenceAdapter();

const intelligence =
  new DecisionRuntimeIntelligenceService(
    new DefaultDecisionEvidencePatternAnalyzer(),
    new DefaultDecisionEvidenceConfidenceAdapter()
  );

const planningEvidence = {
  evidenceId: "EVIDENCE-126-INTELLIGENCE",
  source: "CIVILIZATION_MEMORY",
  summary: "Strategic planning evidence available.",
  confidence: 0.9,
  createdAt: Date.now()
};

const record =
  planningAdapter.toDecisionEvidence(planningEvidence);

const signal =
  intelligence.process({
    id: record.id,
    timestamp: record.timestamp,
    payload: record.payload
  });

console.log(JSON.stringify({
  success:
    signal.evidenceId === planningEvidence.evidenceId &&
    signal.confidence === 0.5 &&
    signal.level === "medium",
  evidenceId:
    signal.evidenceId,
  confidence:
    signal.confidence,
  level:
    signal.level
}));
