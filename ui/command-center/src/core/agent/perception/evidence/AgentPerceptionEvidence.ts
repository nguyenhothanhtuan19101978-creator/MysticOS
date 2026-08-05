/**
 * MysticOS Agent Perception Evidence
 *
 * MCK-037.2
 *
 * Defines observable evidence produced
 * from Agent Perception boundary.
 *
 * This file MUST NOT contain:
 * - signal interpretation logic
 * - reasoning logic
 * - decision logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentPerceptionContract
} from "../AgentPerceptionContract";



export interface AgentPerceptionEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Source perception reference
     */
    readonly perception: AgentPerceptionContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}