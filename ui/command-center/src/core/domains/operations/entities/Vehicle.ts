export interface Vehicle {


    id:string;


    plateNumber:string;


    type:string;


    status:
    | "RUNNING"
    | "MAINTENANCE"
    | "STOPPED";


    driverId?:string;


}
