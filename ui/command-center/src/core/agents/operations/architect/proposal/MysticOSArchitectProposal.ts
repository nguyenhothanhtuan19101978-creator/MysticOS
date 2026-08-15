export type MysticOSArchitectProposalType =
    | "PROPOSAL"
    | "COUNTER_PROPOSAL";

export interface MysticOSArchitectProposal {

    proposalId:string;

    pairId:string;

    architectId:string;

    type:MysticOSArchitectProposalType;

    title:string;

    objective:string;

    hypothesis:string;

    assumptions:string[];

    actions:string[];

    expectedOutcomes:string[];

    risks:string[];

    evidenceIds:string[];

    confidence:number;

    basedOnProposalId?:string;

    createdAt:number;

    sealed:boolean;

}
