import type {
    WorldIdentifier
} from "../events/WorldEventContract";



export type ExecutionIntentStatus =

    | "CREATED"

    | "AUTHORIZED"

    | "BLOCKED"

    | "COMPLETED";





export type ExecutionPriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH"

    | "CRITICAL";





export interface ExecutionIntentContract {


    intentId:
        string;



    world:
        WorldIdentifier;



    sourceDecisionId:
        string;



    actionType:
        string;



    priority:
        ExecutionPriority;



    status:
        ExecutionIntentStatus;



    description:
        string;



    confidence:
        number;



    createdAt:
        number;

}