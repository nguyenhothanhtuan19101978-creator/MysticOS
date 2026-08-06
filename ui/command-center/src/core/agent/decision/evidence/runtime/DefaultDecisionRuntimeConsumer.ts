import type { DecisionEvidenceRecord } from "../DecisionEvidenceRecord";
import type { DecisionRuntimeEvidence } from "./DecisionRuntimeEvidence";

import type { DecisionRuntimeConsumerAdapter } from "./DecisionRuntimeConsumerAdapter";

export class DefaultDecisionRuntimeConsumer
  implements DecisionRuntimeConsumerAdapter {

  consume(
    evidence: DecisionRuntimeEvidence
  ): DecisionEvidenceRecord {

    return {
      id: evidence.id,
      source: "runtime",
      timestamp: evidence.timestamp,
      payload: evidence.payload
    };
  }
}