/**
 * MysticOS Agent Action Evidence
 *
 * MCK-041.2
 *
 * Defines observable evidence generated
 * from Agent Action boundary.
 *
 * This file MUST NOT contain:
 * - action execution logic
 * - permission logic
 * - approval logic
 * - side-effect logic
 * - mutation logic
 * - enforcement logic
 */


import type {
    AgentActionContract
} from "../AgentActionContract";



export interface AgentActionEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Action contract reference
     */
    readonly action: AgentActionContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}