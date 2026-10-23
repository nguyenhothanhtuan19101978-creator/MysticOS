import {
  CivilizationStrategicPlanningDecisionEvidenceAdapter
} from "./CivilizationStrategicPlanningDecisionEvidenceAdapter";

import {
  DecisionEvidenceRuntimeBridgeAdapterFactory
} from "../../../core/agent/decision/evidence/DecisionEvidenceRuntimeBridgeAdapterFactory";

const planningAdapter =
  new CivilizationStrategicPlanningDecisionEvidenceAdapter();

const consumer =
  DecisionEvidenceRuntimeBridgeAdapterFactory.createConsumer();

const planningEvidence = {
  evidenceId: "EVIDENCE-126-RUNTIME",
  source: "CIVILIZATION_MEMORY",
  summary: "Strategic planning evidence available.",
  confidence: 0.9,
  createdAt: Date.now()
};

const record =
  planningAdapter.toDecisionEvidence(planningEvidence);

const consumed =
  consumer.consume({
    id: record.id,
    timestamp: record.timestamp,
    payload: record.payload
  });

console.log(JSON.stringify({
  success:
    consumed.id === planningEvidence.evidenceId &&
    consumed.source === "runtime",
  evidenceId:
    consumed.id,
  source:
    consumed.source
}));
