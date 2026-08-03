/**
 * MysticOS Constitution Reasoning
 *
 * Constitution Reasoning Insight v1.0
 *
 * Purpose:
 * - Explain interpreted Constitution intelligence
 * - Identify rule impact
 * - Provide observation reasoning
 *
 * Boundary:
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


export type ConstitutionReasoningLevel =
    | "NORMAL"
    | "ATTENTION"
    | "ESCALATION";


export interface ConstitutionRuleImpact {


    rule:
        string;


    impact:
        string;


    severity:
        "LOW"
        | "MEDIUM"
        | "HIGH";
}



export interface ConstitutionReasoningInsight {


    evidenceId:
        string;


    reasoningLevel:
        ConstitutionReasoningLevel;


    explanation:
        string;


    ruleImpacts:
        ConstitutionRuleImpact[];


    confidence:
        number;


    readonly:
        true;


    createdAt:
        number;
}