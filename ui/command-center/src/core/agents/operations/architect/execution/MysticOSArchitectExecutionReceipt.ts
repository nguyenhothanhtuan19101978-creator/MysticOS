export type MysticOSArchitectExecutionStatus =
    | "EXECUTED"
    | "ROLLED_BACK"
    | "BLOCKED";

export interface MysticOSArchitectExecutionReceipt {

    executionId:string;

    authorizationId:string;

    proposalId:string;

    pairId:string;

    capabilityId:string;

    status:MysticOSArchitectExecutionStatus;

    previousVersionId:string | null;

    newVersionId:string | null;

    startedAt:number;

    completedAt:number;

    sealed:boolean;

}
