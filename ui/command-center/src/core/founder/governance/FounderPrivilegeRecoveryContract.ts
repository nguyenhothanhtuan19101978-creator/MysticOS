/**
 * Founder Privilege Recovery Contract
 *
 * Declarative contract for privilege lifecycle governance.
 *
 * No privilege mutation.
 * No authorization execution.
 */


export type FounderPrivilegeState =
    | "restricted"
    | "suspended"
    | "eligible-recovery"
    | "restored";


export type FounderRecoveryConditionType =
    | "evidence-confirmed"
    | "boundary-validated"
    | "governance-approved"
    | "architecture-restored";


export interface FounderPrivilegeRecoveryCondition {

    /**
     * Stable condition identity
     */
    readonly id: string;


    /**
     * Condition category
     */
    readonly type:
        FounderRecoveryConditionType;


    /**
     * Human explanation
     */
    readonly description: string;


    /**
     * Evidence required
     */
    readonly requiredEvidence:
        readonly string[];


    /**
     * Condition must pass
     */
    readonly mandatory: boolean;
}



export interface FounderPrivilegeRecoveryRequest {

    /**
     * Current privilege state
     */
    readonly currentState:
        FounderPrivilegeState;


    /**
     * Requested transition
     */
    readonly targetState:
        FounderPrivilegeState;


    /**
     * Recovery evidence
     */
    readonly evidenceIds:
        readonly string[];
}



export interface FounderPrivilegeRecoveryDecision {

    readonly allowed: boolean;


    readonly satisfiedConditions:
        readonly string[];


    readonly missingConditions:
        readonly string[];


    readonly reason: string;
}