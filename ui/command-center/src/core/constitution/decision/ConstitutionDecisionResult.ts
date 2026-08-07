export type ConstitutionDecisionStatus =
    | "APPROVED"
    | "REJECTED"
    | "REVIEW_REQUIRED";


export interface ConstitutionDecisionResult {

    status: ConstitutionDecisionStatus;

    reason: string;

    matchedRules: string[];

    evidenceId?: string;
}