export interface AttendanceRecord {


    id:string;


    driverId:string;


    checkIn:number;


    checkOut?:number;


    status:
    | "PRESENT"
    | "ABSENT";


}
