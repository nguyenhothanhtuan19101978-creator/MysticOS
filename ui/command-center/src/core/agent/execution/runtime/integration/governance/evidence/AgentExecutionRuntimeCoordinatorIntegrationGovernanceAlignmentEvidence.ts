/**
 * MysticOS Agent Execution Runtime Coordinator
 * Integration Governance Alignment Evidence
 *
 * MCK-088.13
 *
 * Defines evidence generated from
 * Integration Governance Alignment boundary.
 *
 * This contract MUST NOT contain:
 * - policy decision logic
 * - approval execution
 * - authorization mutation
 * - execution logic
 */

import type {
    AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentContract
} from "../AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentContract";


export interface AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentEvidence {

    /**
     * Unique evidence identifier
     */
    readonly id: string;


    /**
     * Governance alignment reference
     */
    readonly alignment:
        AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentContract;


    /**
     * Governance observation state
     */
    readonly observation:
        AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentEvidenceState;


    /**
     * Evidence metadata timestamp
     */
    readonly createdAt: string;
}


export type AgentExecutionRuntimeCoordinatorIntegrationGovernanceAlignmentEvidenceState =
    | "CREATED"
    | "OBSERVED"
    | "ALIGNED"
    | "BLOCKED";