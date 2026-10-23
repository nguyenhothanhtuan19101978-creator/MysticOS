export interface BridgeContext {

    correlationId:string;

    sourceWorld:
        | "LIVING"
        | "CONSTITUTION"
        | "MACHINE";


    targetWorld:
        | "LIVING"
        | "CONSTITUTION"
        | "MACHINE";


    createdAt:number;

}
