import type {

    RuntimeActionEvent

}
from "./RuntimeActionEventTypes";




export type RuntimeExecutionStatus =


    | "ACCEPTED"

    | "REJECTED"

    | "COMPLETED"

    | "FAILED";




export interface RuntimeExecutionResult {


    id:string;


    actionEvent:RuntimeActionEvent;


    status:RuntimeExecutionStatus;


    message:string;


    executedAt:number;


}
