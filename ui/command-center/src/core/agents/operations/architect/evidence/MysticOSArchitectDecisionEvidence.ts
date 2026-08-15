export interface MysticOSArchitectDecisionEvidence {

    evidencePackageId:string;

    pairId:string;

    proposalId:string;

    advocateArgumentId:string;

    challengerArgumentId:string;

    dissentId:string;

    resolutionId:string;

    consensusId:string | null;

    evidenceIds:string[];

    conditions:string[];

    unresolvedQuestions:string[];

    dissentPreserved:boolean;

    governanceRequired:boolean;

    constitutionalArbitrationRequired:boolean;

    founderIntentVerificationRequired:boolean;

    rationale:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
