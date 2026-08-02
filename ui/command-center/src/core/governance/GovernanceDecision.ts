/**
 * MysticOS Governance Decision Contract v1.0
 *
 * Role:
 * - Represent governance outcome
 * - Record authority decision
 * - Provide audit information
 */





export type GovernanceDecisionType =

    | "ALLOW"
    | "DENY"
    | "REVIEW_REQUIRED";







export interface GovernanceDecision {


    /**
     * Final governance decision
     */
    decision:
        GovernanceDecisionType;





    /**
     * Explanation of decision
     */
    reason:string;





    /**
     * Rule that produced decision
     */
    ruleId:string;





    /**
     * Evaluation timestamp
     */
    timestamp:number;



}