import { AssignmentStatus } from "./AssignmentStatus";

export interface AssignmentPlan {

    id:string;

    date:string;

    routeId:string;

    vehicleId:string;

    driverId:string;

    status:AssignmentStatus;

}
