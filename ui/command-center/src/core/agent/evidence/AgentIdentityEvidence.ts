/**
 * MysticOS Agent Identity Evidence
 *
 * MCK-030.3
 *
 * Defines observable evidence generated
 * from Agent Identity state.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - lifecycle logic
 * - governance decisions
 */


import type {
    AgentIdentityContract
} from "../AgentIdentityContract";



export interface AgentIdentityEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Referenced agent identity
     */
    readonly agent: AgentIdentityContract;



    /**
     * Evidence creation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence source
     */
    readonly source: string;

}