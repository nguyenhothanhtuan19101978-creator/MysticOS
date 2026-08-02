/**
 * MysticOS Governance Rule Contract v1.1
 *
 * Role:
 * - Define governance law unit
 * - Evaluate runtime actions
 * - Produce governance decisions
 */



import type {
    GovernanceContext
} from "./GovernanceContext";


import type {
    GovernanceDecision
} from "./GovernanceDecision";







export type GovernanceRuleCategory =

    | "SAFETY"
    | "SECURITY"
    | "AUTONOMY"
    | "CONSTITUTION";







export interface GovernanceRule {


    /**
     * Unique rule identity
     */
    id:string;





    /**
     * Human readable rule name
     */
    name:string;





    /**
     * Governance domain
     */
    category:
        GovernanceRuleCategory;





    /**
     * Evaluation priority
     *
     * Higher value = evaluated earlier
     */
    priority:number;






    /**
     * Execute rule evaluation
     */
    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision;



}