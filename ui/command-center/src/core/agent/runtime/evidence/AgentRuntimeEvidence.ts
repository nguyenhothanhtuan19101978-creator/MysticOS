/**
 * MysticOS Agent Runtime Evidence
 *
 * MCK-031.2
 *
 * Defines observable evidence generated
 * from Agent Runtime state.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - runtime control logic
 * - lifecycle transitions
 * - mutation logic
 * - decision logic
 */


import type {
    AgentRuntimeContract
} from "../AgentRuntimeContract";



export interface AgentRuntimeEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Referenced runtime contract
     */
    readonly runtime: AgentRuntimeContract;



    /**
     * Observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin
     */
    readonly source: string;

}