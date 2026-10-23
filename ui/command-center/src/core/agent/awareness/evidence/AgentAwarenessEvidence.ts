/**
 * MysticOS Agent Awareness Evidence
 *
 * MCK-038.2
 *
 * Defines observable evidence generated
 * from Agent Awareness boundary.
 *
 * This file MUST NOT contain:
 * - awareness evaluation logic
 * - interpretation logic
 * - reasoning logic
 * - decision logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentAwarenessContract
} from "../AgentAwarenessContract";



export interface AgentAwarenessEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Awareness contract reference
     */
    readonly awareness: AgentAwarenessContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}