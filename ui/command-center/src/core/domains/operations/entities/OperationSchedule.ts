export interface OperationSchedule {


    id:string;


    driverId:string;


    vehicleId:string;


    routeId:string;


    startTime:number;


    endTime:number;


    status:
    | "PLANNED"
    | "RUNNING"
    | "COMPLETED";


}
