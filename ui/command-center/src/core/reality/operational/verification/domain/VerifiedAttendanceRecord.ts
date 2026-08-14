export interface VerifiedAttendanceRecord {

    id:string;

    date:string;

    driverId:string;

    routeId:string;

    vehicleId:string;

    plannedAssignmentId:string;

    actualAssignmentId:string;

    status:
    | "MATCH"
    | "CHANGED"
    | "CANCELLED";

}
