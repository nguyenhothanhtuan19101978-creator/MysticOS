export interface MysticOSArchitectNegotiationProposal {

    negotiationId:string;

    pairId:string;

    proposalId:string;

    initiatingArchitectId:string;

    respondingArchitectId:string;

    offeredConditions:string[];

    requestedConcessions:string[];

    unresolvedIssues:string[];

    createdAt:number;

    sealed:boolean;

}
