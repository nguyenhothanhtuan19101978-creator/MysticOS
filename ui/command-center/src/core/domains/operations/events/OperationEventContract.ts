export interface OperationEventContract {


    id:string;


    type:
    | "START_TRIP"
    | "END_TRIP"
    | "DELAY"
    | "WARNING"
    | "ACCIDENT"
    | "MAINTENANCE";


    entityType:
    | "VEHICLE"
    | "DRIVER"
    | "ROUTE";


    entityId:string;


    payload:unknown;


    timestamp:number;


}
