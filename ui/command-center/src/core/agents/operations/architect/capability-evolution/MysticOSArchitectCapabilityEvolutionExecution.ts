export interface MysticOSArchitectCapabilityEvolutionExecution {

    executionId:string;

    proposalId:string;

    architectId:string;

    pairId:string;

    capabilityId:string;

    previousVersionId:string | null;

    newVersionId:string;

    stage:
        | "CANARY"
        | "ACTIVE"
        | "ROLLED_BACK";

    status:
        | "PENDING"
        | "APPLIED"
        | "REVERTED";

    createdAt:number;

    sealed:boolean;

}
