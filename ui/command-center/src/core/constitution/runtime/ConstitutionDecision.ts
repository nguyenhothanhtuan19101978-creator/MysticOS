/**
 * MysticOS Constitution Decision Contract
 *
 * MCK-030.2
 *
 * Defines constitutional evaluation result.
 *
 * This file MUST NOT contain:
 * - rule evaluation logic
 * - runtime execution logic
 * - protocol transition logic
 * - governance implementation
 */



export type ConstitutionDecisionStatus =

    | "ALLOWED"

    | "DENIED";








export interface ConstitutionDecision {


    /**
     * Constitutional evaluation status
     */
    status:
        ConstitutionDecisionStatus;



    /**
     * Explanation for decision
     */
    reason:
        string;



    /**
     * Decision creation timestamp
     */
    timestamp:
        number;



    /**
     * Whether evidence must be generated
     */
    evidenceRequired:
        boolean;



    /**
     * Optional constitutional metadata
     */
    metadata?:
        Record<string, unknown>;

}