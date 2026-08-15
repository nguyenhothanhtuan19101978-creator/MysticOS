export type MysticOSDeliberationPosition =
    | "SUPPORT"
    | "CHALLENGE"
    | "ABSTAIN";

export interface MysticOSArchitectDeliberationArgument {

    argumentId:string;

    proposalId:string;

    architectId:string;

    round:number;

    position:MysticOSDeliberationPosition;

    claim:string;

    reasoning:string;

    evidenceIds:string[];

    confidence:number;

    riskAssessment:number;

    createdAt:number;

    sealed:boolean;

}
