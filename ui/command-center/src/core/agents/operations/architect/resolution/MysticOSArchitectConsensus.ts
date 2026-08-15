export interface MysticOSArchitectConsensus {

    consensusId:string;

    pairId:string;

    resolutionId:string;

    proposition:string;

    supportingEvidenceIds:string[];

    conditions:string[];

    dissentPreserved:boolean;

    confidence:number;

    governanceReady:boolean;

    createdAt:number;

    sealed:boolean;

}
