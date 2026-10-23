/**
 * MysticOS Agent Intelligence Evidence
 *
 * MCK-034.2
 *
 * Defines observable evidence generated
 * from Agent Intelligence boundary.
 *
 * This file MUST NOT contain:
 * - reasoning logic
 * - decision logic
 * - inference execution
 * - learning logic
 * - action execution
 * - mutation logic
 */


import type {
    AgentIntelligenceContract
} from "../AgentIntelligenceContract";



export interface AgentIntelligenceEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Referenced intelligence contract
     */
    readonly intelligence: AgentIntelligenceContract;



    /**
     * Observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin
     */
    readonly source: string;

}