/**
 * MysticOS Agent Planning Runtime Governance Adapter
 *
 * MCK-087.3
 *
 * Defines governance boundary adaptation
 * for Agent Planning Runtime.
 *
 * Responsibilities:
 * - Evaluate runtime contract state
 * - Produce immutable governance evidence
 * - Preserve planning/runtime separation
 *
 * MUST NOT:
 * - execute plans
 * - mutate runtime
 * - create planning decisions
 */

import type {
    AgentPlanningRuntimeContract
} from "../AgentPlanningRuntimeContract";


import type {
    AgentPlanningEvidence
} from "../../evidence/AgentPlanningEvidence";


/**
 * Governance decision output
 */
export interface AgentPlanningRuntimeGovernanceDecision {


    /**
     * Governance approval result
     */
    approved: boolean;


    /**
     * Governance explanation
     */
    reason: string;


    /**
     * Immutable evidence snapshot
     */
    evidence: AgentPlanningEvidence;

}


/**
 * Agent Planning Runtime Governance Adapter
 */
export class AgentPlanningRuntimeGovernanceAdapter {


    /**
     * Evaluate runtime contract through governance boundary
     */
    public evaluate(
        runtime: AgentPlanningRuntimeContract
    ): AgentPlanningRuntimeGovernanceDecision {


        const approved =
            runtime.state !== "BLOCKED";


        const reason =
            approved
                ? "Agent planning runtime accepted by governance boundary."
                : "Agent planning runtime rejected by governance boundary.";


        const sourceEvidence =
            runtime.evidence;


        const evidence: AgentPlanningEvidence = {


            id:
                `planning-runtime-governance-${Date.now()}`,


            planningContractId:
                runtime.planningContract.id,


            reasoningEvidenceId:
                sourceEvidence?.reasoningEvidenceId
                ?? "runtime-governance-boundary",


            objective:
                runtime.planningContract.objective,


            stepCount:
                runtime.planningContract.steps.length,


            confidence:
                sourceEvidence?.confidence
                ?? 0,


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