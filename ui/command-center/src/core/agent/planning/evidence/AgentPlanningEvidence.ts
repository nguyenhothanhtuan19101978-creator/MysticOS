/**
 * MysticOS Agent Planning Evidence
 *
 * MCK-040.2
 *
 * Defines observable evidence generated
 * from Agent Planning boundary.
 *
 * This file MUST NOT contain:
 * - planning evaluation logic
 * - optimization logic
 * - approval logic
 * - decision logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentPlanningContract
} from "../AgentPlanningContract";



export interface AgentPlanningEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Planning contract reference
     */
    readonly planning: AgentPlanningContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}