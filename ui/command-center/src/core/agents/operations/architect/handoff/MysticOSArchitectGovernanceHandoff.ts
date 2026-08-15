export interface MysticOSArchitectGovernanceHandoff {

    handoffId:string;

    proposalId:string;

    decisionId:string;

    pairId:string;

    submittedBy:
        "DUAL_ARCHITECT_PAIR";

    governanceRequired:boolean;

    governanceAuthority:
        "CONSTITUTIONAL_GOVERNANCE";

    requiredChecks:string[];

    evidenceIds:string[];

    conditions:string[];

    createdAt:number;

    sealed:boolean;

}
