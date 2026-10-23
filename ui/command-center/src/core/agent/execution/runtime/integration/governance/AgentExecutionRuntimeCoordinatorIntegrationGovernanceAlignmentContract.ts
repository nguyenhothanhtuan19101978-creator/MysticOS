/**
 * MysticOS Agent Execution Runtime Coordinator
 * Integration Governance Alignment Contract
 *
 * MCK-088.12
 *
 * Defines governance alignment boundary
 * for Execution Runtime Coordinator Integration.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - approval logic
 * - authorization logic
 * - policy mutation logic
 */

import type {
    AgentExecutionRuntimeCoordinatorIntegrationContract
} from "../AgentExecutionRuntimeCoordinatorIntegrationContract";


export interface AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentContract {

    /**
     * Integration reference
     */
    readonly integration:
        AgentExecutionRuntimeCoordinatorIntegrationContract;


    /**
     * Governance alignment identifier
     */
    readonly alignmentId: string;


    /**
     * Governance alignment state
     */
    readonly state:
        AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentState;


    /**
     * Compliance observation reference
     */
    readonly observationId: string;
}


export type AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentState =
    | "PENDING"
    | "OBSERVED"
    | "ALIGNED"
    | "BLOCKED";