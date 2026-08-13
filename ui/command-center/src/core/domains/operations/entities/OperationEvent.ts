export interface OperationEvent {


    id:string;


    type:
    | "ACCIDENT"
    | "WARNING"
    | "DELAY"
    | "COMPLETED";


    entityId:string;


    message:string;


    timestamp:number;


}
