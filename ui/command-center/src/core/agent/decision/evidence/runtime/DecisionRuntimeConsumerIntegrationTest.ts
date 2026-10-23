import { DecisionEvidenceRuntimeBridgeAdapterFactory } 
from "../DecisionEvidenceRuntimeBridgeAdapterFactory";

const consumer =
  DecisionEvidenceRuntimeBridgeAdapterFactory.createConsumer();

const runtimeEvidence = {
  id: "runtime-evidence-001",
  timestamp: Date.now(),
  payload: {
    event: "runtime_test",
    status: "healthy"
  }
};

const decisionEvidence = consumer.consume(runtimeEvidence);

const success =
  decisionEvidence.id === runtimeEvidence.id &&
  decisionEvidence.source === "runtime";

console.log(
  JSON.stringify(
    {
      test: "MCK-099.2.4.4 Runtime Consumer Integration",
      success,
      evidenceId: decisionEvidence.id,
      source: decisionEvidence.source
    },
    null,
    2
  )
);

if (!success) {
  throw new Error(
    "MCK-099.2.4.4 Runtime Consumer Integration Failed"
  );
}