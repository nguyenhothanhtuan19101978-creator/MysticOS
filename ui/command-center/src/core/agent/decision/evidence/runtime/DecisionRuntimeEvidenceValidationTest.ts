import { DecisionEvidenceRuntimeBridgeAdapterFactory }
from "../DecisionEvidenceRuntimeBridgeAdapterFactory";


const consumer =
  DecisionEvidenceRuntimeBridgeAdapterFactory.createConsumer();


const validEvidence = {
  id: "runtime-valid-001",
  timestamp: Date.now(),
  payload: {
    event: "validation_test",
    status: "healthy"
  }
};


const invalidEvidence = {
  id: "",
  timestamp: 0,
  payload: null
};


const validResult =
  consumer.consume(validEvidence);


let invalidRejected = false;

try {
  consumer.consume(invalidEvidence);
} catch {
  invalidRejected = true;
}


const success =
  validResult.id === "runtime-valid-001" &&
  invalidRejected;


console.log(
  JSON.stringify(
    {
      test:
        "MCK-099.2.5.4 Runtime Evidence Validation Test",
      success,
      validEvidenceAccepted:
        validResult.id === "runtime-valid-001",
      invalidEvidenceRejected:
        invalidRejected
    },
    null,
    2
  )
);


if (!success) {
  throw new Error(
    "MCK-099.2.5.4 Validation Failed"
  );
}