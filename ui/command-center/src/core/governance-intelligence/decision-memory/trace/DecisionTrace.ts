import type {
    ArchitectureDecision
} from "../ArchitectureDecision";



export type DecisionTraceAction =
    | "CREATED"
    | "APPROVED"
    | "DEPRECATED"
    | "REJECTED"
    | "UPDATED";



export interface DecisionTrace {


    id:
        string;



    decisionId:
        string;



    action:
        DecisionTraceAction;



    decision:
        ArchitectureDecision;



    reason:
        string;



    timestamp:
        number;



    evidence?:
        string;



}



