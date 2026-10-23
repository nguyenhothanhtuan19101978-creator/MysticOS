/**
 * MysticOS Agent Planning Execution Runtime Evidence Bridge
 *
 * MCK-088.3
 *
 * Converts runtime execution observations
 * into immutable execution evidence.
 *
 * MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - governance decisions
 */


import type {
    AgentPlanningExecutionRuntimeObservation
} from "../AgentPlanningExecutionRuntimeAdapter";


import type {
    AgentPlanningExecutionEvidence
} from "../../evidence/AgentPlanningExecutionEvidence";



export class AgentPlanningExecutionRuntimeEvidenceBridge {



    /**
     * Creates immutable evidence
     * from runtime observation.
     */
    public createEvidence(
        observation: AgentPlanningExecutionRuntimeObservation
    ): AgentPlanningExecutionEvidence {


        return {


            id:
                crypto.randomUUID(),


            executionId:
                observation.executionId,


            runtimeId:
                observation.runtimeId,


            planningContractId:
                observation.planningContractId,


            objective:
                observation.objective,


            stepCount:
                observation.stepCount,


            confidence:
                observation.confidence,


            createdAt:
                Date.now()

        };

    }

}