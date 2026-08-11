import type {
  StrategicAwarenessCommandGovernanceResult,
  StrategicAwarenessGovernanceEvidenceReference
} from "./StrategicAwarenessCommandGovernanceContract";

import {
  strategicAwarenessCommandGovernanceEvaluationAdapter
} from "./StrategicAwarenessCommandGovernanceEvaluationAdapter";



export interface StrategicAwarenessCommandGovernanceExecutionGate {

  execute(
    evidence:
    StrategicAwarenessGovernanceEvidenceReference
  ):
    StrategicAwarenessCommandGovernanceResult;

}



export class StrategicAwarenessCommandGovernanceExecutionGateImpl
implements StrategicAwarenessCommandGovernanceExecutionGate {


  execute(
    evidence:
    StrategicAwarenessGovernanceEvidenceReference
  ):
  StrategicAwarenessCommandGovernanceResult {


    const evaluation =
      strategicAwarenessCommandGovernanceEvaluationAdapter
        .evaluate(evidence);



    if (
      evaluation.decision !== "ALLOW"
    ) {

      return {

        ...evaluation,

        status:
          "BLOCKED",

        reason:
          "Governance execution gate blocked command."

      };

    }



    return {

      ...evaluation,

      status:
        "APPROVED",

      reason:
        "Governance execution gate approved command."

    };

  }

}



export const strategicAwarenessCommandGovernanceExecutionGate =
new StrategicAwarenessCommandGovernanceExecutionGateImpl();

