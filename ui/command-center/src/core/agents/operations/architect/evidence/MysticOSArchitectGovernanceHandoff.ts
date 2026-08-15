export interface MysticOSArchitectGovernanceHandoff {

    handoffId:string;

    evidencePackageId:string;

    pairId:string;

    proposalId:string;

    governanceReason:string;

    evidenceIds:string[];

    conditions:string[];

    unresolvedQuestions:string[];

    arbitrationRequired:boolean;

    founderIntentVerificationRequired:boolean;

    architectAuthority:
        "ADVISORY_ONLY";

    executionAuthorized:boolean;

    createdAt:number;

    sealed:boolean;

}
