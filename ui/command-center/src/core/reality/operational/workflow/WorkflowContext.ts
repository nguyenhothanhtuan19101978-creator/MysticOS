import {
 OperationalWorkflowState
} from "../state/OperationalWorkflowState";


export interface OperationalWorkflowContext {


    date:string;


    state:OperationalWorkflowState;


    routeCount:number;


    verifiedCount:number;


}
