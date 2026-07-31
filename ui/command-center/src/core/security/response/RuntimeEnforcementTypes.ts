import type {

    SecurityResponsePlan

}
from "./SecurityResponseTypes";




export type RuntimeEnforcementStatus =


    | "PENDING"

    | "AUTHORIZED"

    | "EXECUTED"

    | "BLOCKED";




export interface RuntimeEnforcementRequest {


    id:string;


    responsePlan:SecurityResponsePlan;


    status:RuntimeEnforcementStatus;


    requestedAt:number;


}
