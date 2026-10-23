/**
 * MysticOS Agent Execution Runtime Coordinator Governance Adapter
 *
 * MCK-088.6
 *
 * Defines governance alignment adapter
 * for Execution Runtime Coordinator.
 *
 * This adapter MUST NOT contain:
 * - execution logic
 * - governance decision logic
 * - authorization logic
 * - mutation logic
 */

import type {
    AgentExecutionRuntimeCoordinatorContract
} from "../AgentExecutionRuntimeCoordinatorContract";

import type {
    AgentExecutionRuntimeCoordinatorEvidence
} from "../evidence/AgentExecutionRuntimeCoordinatorEvidence";


export interface AgentExecutionRuntimeCoordinatorGovernanceAdapter {

    /**
     * Coordinator governance reference
     */
    readonly coordinator:
        AgentExecutionRuntimeCoordinatorContract;


    /**
     * Governance alignment evidence
     */
    readonly evidence:
        AgentExecutionRuntimeCoordinatorEvidence;


    /**
     * Governance alignment state
     */
    readonly alignment:
        AgentExecutionRuntimeCoordinatorGovernanceAlignment;
}


export type AgentExecutionRuntimeCoordinatorGovernanceAlignment =
    | "UNALIGNED"
    | "OBSERVED"
    | "ALIGNED"
    | "BLOCKED";