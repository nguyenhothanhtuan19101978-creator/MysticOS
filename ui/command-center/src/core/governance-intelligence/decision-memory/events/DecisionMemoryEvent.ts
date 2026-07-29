import type {
    ArchitectureDecision
} from "../ArchitectureDecision";



export type DecisionMemoryEventType =

    | "DECISION_CREATED"

    | "DECISION_APPROVED"

    | "DECISION_UPDATED"

    | "DECISION_DEPRECATED"

    | "DECISION_REJECTED";




export interface DecisionMemoryEvent {



    id:
        string;



    type:
        DecisionMemoryEventType;



    decision:
        ArchitectureDecision;



    timestamp:
        number;



    source:
        string;



}



