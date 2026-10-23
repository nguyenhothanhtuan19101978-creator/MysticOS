import type {

    RuntimeEnforcementRequest

}
from "./RuntimeEnforcementTypes";




export type RuntimeActionStatus =


    | "CREATED"

    | "DISPATCHED"

    | "COMPLETED"

    | "FAILED";




export interface RuntimeActionEvent {


    id:string;


    enforcementRequest:RuntimeEnforcementRequest;


    status:RuntimeActionStatus;


    createdAt:number;


}
