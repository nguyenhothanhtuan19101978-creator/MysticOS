/**
 * MysticOS Agent Planning Runtime Governance Adapter
 *
 * MCK-087.5
 *
 * Defines governance observation boundary
 * for Agent Planning Runtime.
 *
 * MUST NOT contain:
 * - approval logic
 * - rejection logic
 * - execution logic
 * - state mutation
 */


import type {
    AgentPlanningRuntimeState
} from "../AgentPlanningRuntimeState";


import type {
    AgentPlanningGovernanceBoundary
} from "../../governance/AgentPlanningGovernanceBoundary";


export interface AgentPlanningRuntimeGovernanceAdapter {


    /**
     * Submit runtime state
     * for governance observation.
     */
    observeGovernance(
        state: AgentPlanningRuntimeState
    ): AgentPlanningGovernanceBoundary;


    /**
     * Read governance boundary result.
     */
    readGovernance(
        runtimeId: string
    ): AgentPlanningGovernanceBoundary | undefined;

}