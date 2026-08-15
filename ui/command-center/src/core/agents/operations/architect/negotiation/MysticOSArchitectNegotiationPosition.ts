export type MysticOSArchitectNegotiationPosition =
    | "ACCEPT"
    | "REJECT"
    | "CONDITIONAL";

export interface MysticOSArchitectNegotiationPositionRecord {

    architectId:string;

    pairId:string;

    proposalId:string;

    position:MysticOSArchitectNegotiationPosition;

    conditions:string[];

    concessions:string[];

    nonNegotiables:string[];

    evidenceIds:string[];

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
