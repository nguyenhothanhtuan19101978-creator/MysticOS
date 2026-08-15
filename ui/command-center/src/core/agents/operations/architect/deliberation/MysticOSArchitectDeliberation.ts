export type MysticOSDeliberationPhase =
    | "CHALLENGE"
    | "DEFENSE"
    | "REBUTTAL"
    | "FINAL_POSITION";

export type MysticOSDeliberationOutcome =
    | "CONSENSUS"
    | "PARTIAL_CONSENSUS"
    | "DISSENT"
    | "INCONCLUSIVE";

export interface MysticOSDeliberationStatement {

    statementId:string;

    pairId:string;

    architectId:string;

    phase:MysticOSDeliberationPhase;

    content:string;

    evidenceIds:string[];

    confidence:number;

    createdAt:number;

}

export interface MysticOSDeliberationSession {

    sessionId:string;

    pairId:string;

    proposalId:string;

    counterProposalId:string;

    currentPhase:MysticOSDeliberationPhase;

    round:number;

    statements:MysticOSDeliberationStatement[];

    outcome?:MysticOSDeliberationOutcome;

    sealed:boolean;

    createdAt:number;

}
