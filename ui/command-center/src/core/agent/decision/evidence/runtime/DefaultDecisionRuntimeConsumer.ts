import type { DecisionEvidenceRecord } from "../DecisionEvidenceRecord";
import type { DecisionRuntimeEvidence } from "./DecisionRuntimeEvidence";

import type { DecisionRuntimeConsumerAdapter } 
from "./DecisionRuntimeConsumerAdapter";

import { DefaultDecisionRuntimeEvidenceValidator }
from "./DefaultDecisionRuntimeEvidenceValidator";

export class DefaultDecisionRuntimeConsumer
  implements DecisionRuntimeConsumerAdapter {

  private readonly validator =
    new DefaultDecisionRuntimeEvidenceValidator();

  consume(
    evidence: DecisionRuntimeEvidence
  ): DecisionEvidenceRecord {

    if (!this.validator.validate(evidence)) {
      throw new Error(
        "Invalid runtime evidence"
      );
    }

    return {
      id: evidence.id,
      source: "runtime",
      timestamp: evidence.timestamp,
      payload: evidence.payload
    };
  }
}