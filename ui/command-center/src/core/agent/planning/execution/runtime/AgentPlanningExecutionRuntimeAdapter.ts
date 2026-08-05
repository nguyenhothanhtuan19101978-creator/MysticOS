/**
 * MysticOS Agent Planning Execution Runtime Adapter
 *
 * MCK-088.2
 *
 * Connects Agent Planning Execution Intent
 * with Runtime Observation Boundary.
 *
 * MUST NOT contain:
 * - execution engine logic
 * - external side effects
 * - direct agent mutation
 * - governance decisions
 */


import type {
    AgentPlanningExecutionIntent
} from "../AgentPlanningExecutionIntent";


import type {
    AgentPlanningExecutionContract
} from "../AgentPlanningExecutionContract";


import type {
    AgentPlanningExecutionEvidence
} from "../evidence/AgentPlanningExecutionEvidence";



/**
 * Runtime execution observation
 */
export interface AgentPlanningExecutionRuntimeObservation {


    /**
     * Runtime execution identifier
     */
    executionId: string;



    /**
     * Current execution runtime state
     */
    state:
        | "CREATED"
        | "OBSERVING"
        | "READY"
        | "WAITING_GOVERNANCE"
        | "COMPLETED"
        | "FAILED";



    /**
     * Observation timestamp
     */
    observedAt: number;



    /**
     * Generated evidence reference
     */
    evidence?: AgentPlanningExecutionEvidence;

}



/**
 * Agent Planning Execution Runtime Adapter
 *
 * Responsibility:
 * - create runtime observation boundary
 * - preserve execution lifecycle visibility
 * - provide evidence attachment point
 *
 * Non responsibility:
 * - execute tasks
 * - approve execution
 * - mutate planning state
 */
export class AgentPlanningExecutionRuntimeAdapter {



    /**
     * Creates execution runtime observation.
     *
     * This method MUST remain:
     * - deterministic
     * - side-effect free
     * - governance neutral
     */
    public createObservation(
        _contract: AgentPlanningExecutionContract,
        _intent: AgentPlanningExecutionIntent
    ): AgentPlanningExecutionRuntimeObservation {


        return {

            executionId:
                crypto.randomUUID(),


            state:
                "OBSERVING",


            observedAt:
                Date.now()

        };

    }


}