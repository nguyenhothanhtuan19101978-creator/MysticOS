/**
 * MysticOS Agent Planning Execution Governance Boundary
 *
 * MCK-088.4
 *
 * Defines governance control boundary
 * before execution authorization.
 *
 * MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - scheduling logic
 * - external side effects
 */


import type {
    AgentPlanningExecutionContract
} from "../AgentPlanningExecutionContract";


import type {
    AgentPlanningExecutionEvidence
} from "../evidence/AgentPlanningExecutionEvidence";


export interface AgentPlanningExecutionGovernanceDecision {


    /**
     * Authorization result
     */
    approved: boolean;


    /**
     * Governance reason
     */
    reason: string;


    /**
     * Immutable evidence
     */
    evidence: AgentPlanningExecutionEvidence;

}


/**
 * Execution governance boundary
 */
export class AgentPlanningExecutionGovernanceBoundary {


    /**
     * Evaluate execution request
     */
    public evaluate(
        execution: AgentPlanningExecutionContract
    ): AgentPlanningExecutionGovernanceDecision {


        const approved =
            execution.state !== "BLOCKED";


        const reason =
            approved
                ? "Execution request accepted by governance boundary."
                : "Execution request blocked by governance boundary.";


        const evidence: AgentPlanningExecutionEvidence = {


            id:
                `execution-governance-${Date.now()}`,


            executionId:
                execution.executionId,


            runtimeId:
                execution.runtimeId,


            planningContractId:
                execution.planningContractId,


            objective:
                execution.objective,


            stepCount:
                execution.stepCount,


            confidence:
                execution.confidence,


            createdAt:
                Date.now()

        };


        return {

            approved,

            reason,

            evidence

        };

    }

}