export interface MysticOSArchitectPairEvolutionProposal {

    proposalId:string;

    pairId:string;

    proposerId:string;

    reviewerId:string;

    capabilityId:string;

    proposedVersion:string;

    rationale:string;

    evidenceIds:string[];

    proposerConfidence:number;

    reviewerConfidence:number;

    proposerRisk:number;

    reviewerRisk:number;

    constitutionalIntegrity:boolean;

    createdAt:number;

    sealed:boolean;

}
