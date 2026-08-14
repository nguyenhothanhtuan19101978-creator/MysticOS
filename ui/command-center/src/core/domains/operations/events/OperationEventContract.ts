export interface OperationEventContract {

    id:string;

    type:string;

    entityType:string;

    entityId:string;

    payload: unknown;

    timestamp:number;


    description?:string;


    severity?:
        | "LOW"
        | "MEDIUM"
        | "HIGH";


    source?:string;

}


export type OperationEvent =
    OperationEventContract;