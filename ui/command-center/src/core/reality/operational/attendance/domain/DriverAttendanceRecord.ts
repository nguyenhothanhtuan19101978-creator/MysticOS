import { AttendanceStatus } from "./AttendanceStatus";

export interface DriverAttendanceRecord {

    id:string;

    driverId:string;

    date:string;

    routeId:string;

    status:AttendanceStatus;

    consecutiveWorkDays:number;

    note?:string;

}
