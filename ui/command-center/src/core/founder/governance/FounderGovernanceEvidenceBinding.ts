/**
 * Founder Governance Evidence Binding
 *
 * Connects governance evaluation
 * with evidence trace requirements.
 *
 * This layer does not capture evidence.
 * It only defines the binding contract.
 */


export type GovernanceEvidenceType =
    | "decision-record"
    | "architecture-context"
    | "boundary-validation"
    | "capability-analysis"
    | "recovery-validation"
    | "evidence-record";


export interface FounderGovernanceEvidenceReference {

    /**
     * Stable evidence identity
     */
    readonly evidenceId: string;


    /**
     * Evidence category
     */
    readonly type: GovernanceEvidenceType;


    /**
     * Source location
     */
    readonly source?: string;


    /**
     * Time captured
     */
    readonly timestamp: number;
}



export interface FounderGovernanceDecisionTrace {

    /**
     * Governance rule involved
     */
    readonly ruleId: string;


    /**
     * Decision identity
     */
    readonly decisionId: string;


    /**
     * Actor making request
     */
    readonly actorId: string;


    /**
     * Evidence supporting decision
     */
    readonly evidence:
        readonly FounderGovernanceEvidenceReference[];


    /**
     * Validation status
     */
    readonly validated: boolean;
}



export interface FounderGovernanceEvidenceRequirement {

    readonly ruleId: string;

    readonly requiredEvidence:
        readonly GovernanceEvidenceType[];
}