export interface MysticOSGovernanceContext {

    pairId:string;

    proposalId:string;

    counterProposalId:string;

    evidenceReliability:number;

    evidenceSufficient:boolean;

    contradictionDetected:boolean;

    dissentPresent:boolean;

    conflictSeverity:
        "LOW" |
        "MEDIUM" |
        "HIGH" |
        "CRITICAL";

    constitutionCompliant:boolean;

    founderReviewRequired:boolean;

    riskScore:number;

    evidenceIds:string[];

}
