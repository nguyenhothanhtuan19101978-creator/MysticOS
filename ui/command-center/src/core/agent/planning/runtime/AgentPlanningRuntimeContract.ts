/**
 * MysticOS Agent Planning Runtime Contract
 *
 * MCK-087.1
 *
 * Defines the boundary contract between
 * Agent Planning Intelligence and Runtime Layer.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - scheduling logic
 * - governance decisions
 */


import type {
    AgentPlanningContract
} from "../AgentPlanningContract";


import type {
    AgentPlanningEvidence
} from "../evidence/AgentPlanningEvidence";


/**
 * Runtime planning lifecycle state
 */
export type AgentPlanningRuntimeState =
    | "CREATED"
    | "ANALYZING"
    | "READY"
    | "BLOCKED"
    | "COMPLETED";


/**
 * Runtime planning contract
 */
export interface AgentPlanningRuntimeContract {


    /**
     * Unique runtime planning identifier
     */
    id: string;


    /**
     * Current runtime state
     */
    state: AgentPlanningRuntimeState;


    /**
     * Source planning contract
     */
    planningContract: AgentPlanningContract;


    /**
     * Evidence generated during planning runtime
     */
    evidence?: AgentPlanningEvidence;


    /**
     * Creation timestamp
     */
    createdAt: number;


    /**
     * Last update timestamp
     */
    updatedAt: number;

}