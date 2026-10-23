/**
 * MysticOS Agent Context Evidence
 *
 * MCK-036.2
 *
 * Defines observable evidence generated
 * from Agent Context boundary.
 *
 * This file MUST NOT contain:
 * - context analysis logic
 * - reasoning logic
 * - decision logic
 * - action execution
 * - mutation logic
 */


import type {
    AgentContextContract
} from "../AgentContextContract";



export interface AgentContextEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Referenced context contract
     */
    readonly context: AgentContextContract;



    /**
     * Context observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin
     */
    readonly source: string;

}