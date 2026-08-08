import type {
    WorldIdentifier
} from "../events/WorldEventContract";



export type DecisionPriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH"

    | "CRITICAL";




export type DecisionStatus =

    | "PROPOSED"

    | "APPROVED"

    | "REJECTED"

    | "EXECUTED";





export interface WorldDecisionContract {


    decisionId:
        string;



    world:
        WorldIdentifier;



    decisionType:
        string;



    priority:
        DecisionPriority;



    status:
        DecisionStatus;



    contextId:
        string;



    reasoning:
        string;



    confidence:
        number;



    createdAt:
        number;

}