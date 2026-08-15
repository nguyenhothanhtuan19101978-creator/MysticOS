export type MysticOSArchitectPromotionDecision =
    | "REJECT"
    | "CANDIDATE"
    | "PROMOTE";

export interface MysticOSArchitectPromotionEvidence {

    experimentId:string;

    cycleId:string;

    observedAlignment:number;

    improvement:number;

    hypothesisSupported:boolean;

    learningEligible:boolean;

    repeatedEvidenceCount:number;

    failedEvidenceCount:number;

    createdAt:number;

}

export interface MysticOSArchitectPromotionResult {

    experimentId:string;

    decision:
        MysticOSArchitectPromotionDecision;

    evidenceScore:number;

    confidence:number;

    reason:string;

    governanceRequired:boolean;

    evaluatedAt:number;

}
