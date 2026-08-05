/**
 * MysticOS Agent Planning Runtime Evidence Bridge
 *
 * MCK-087.4
 *
 * Connects Agent Planning Runtime
 * with Planning Evidence observation layer.
 *
 * MUST NOT contain:
 * - execution logic
 * - evidence mutation
 * - governance decisions
 */


import type {
    AgentPlanningRuntimeState
} from "../AgentPlanningRuntimeState";


import type {
    AgentPlanningEvidence
} from "../../evidence/AgentPlanningEvidence";


export interface AgentPlanningRuntimeEvidenceBridge {


    /**
     * Generate evidence observation
     * from runtime state.
     */
    createEvidence(
        state: AgentPlanningRuntimeState
    ): AgentPlanningEvidence;


    /**
     * Read evidence snapshot.
     */
    readEvidence(
        runtimeId: string
    ): AgentPlanningEvidence | undefined;

}