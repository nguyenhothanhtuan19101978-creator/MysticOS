export type MysticOSArchitectConsensusStatus =
    | "CONSENSUS"
    | "CONDITIONAL_CONSENSUS"
    | "DISSENT"
    | "DEADLOCK";

export interface MysticOSArchitectConsensus {

    consensusId:string;

    pairId:string;

    proposalId:string;

    status:MysticOSArchitectConsensusStatus;

    agreedConditions:string[];

    unresolvedIssues:string[];

    supportingArchitectIds:string[];

    evidenceIds:string[];

    confidence:number;

    governanceRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
