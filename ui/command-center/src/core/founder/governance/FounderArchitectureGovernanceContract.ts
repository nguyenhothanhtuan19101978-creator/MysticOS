/**
 * Founder Architecture Governance Contract
 *
 * Declarative constitutional contract.
 * No execution.
 * No UI dependency.
 * No evidence mutation.
 */

export type FounderGovernanceRuleSeverity =
    | "advisory"
    | "required"
    | "blocking";


export type FounderGovernanceRuleStatus =
    | "active"
    | "deprecated"
    | "suspended";


export interface FounderArchitectureGovernanceRule {

    readonly id: string;

    readonly principle: string;

    readonly intent: string;

    readonly scope: readonly string[];

    readonly severity: FounderGovernanceRuleSeverity;

    readonly status: FounderGovernanceRuleStatus;

    readonly forbiddenPatterns: readonly string[];

    readonly requiredEvidence: readonly string[];

    readonly validationBoundary: string;
}


export interface FounderGovernanceEvaluationRequest {

    readonly actorId: string;

    readonly action: string;

    readonly targetBoundary: string;

    readonly evidenceAvailable: readonly string[];
}


export interface FounderGovernanceEvaluationResult {

    readonly allowed: boolean;

    readonly matchedRules: readonly string[];

    readonly requiredRecovery?: readonly string[];

    readonly reason: string;
}