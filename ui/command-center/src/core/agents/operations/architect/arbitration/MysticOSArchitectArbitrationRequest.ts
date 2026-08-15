export interface MysticOSArchitectArbitrationRequest {

    arbitrationId:string;

    pairId:string;

    proposalId:string;

    dissentReason:string;

    architectAPosition:string;

    architectBPosition:string;

    evidenceIds:string[];

    createdAt:number;

    sealed:boolean;

}
