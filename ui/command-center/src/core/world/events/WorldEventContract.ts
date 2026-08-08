export type WorldIdentifier =
    | "LIVING_WORLD"
    | "CONSTITUTION_WORLD"
    | "MACHINE_WORLD";


export type WorldEventType =
    | "STATE_CHANGED"
    | "DECISION_CREATED"
    | "EXECUTION_STARTED"
    | "EXECUTION_COMPLETED"
    | "GOVERNANCE_UPDATED"
    | "AWARENESS_UPDATED";



export interface WorldEventContract {

    eventId: string;


    sourceWorld:
        WorldIdentifier;


    targetWorld:
        WorldIdentifier
        | "ALL_WORLDS";


    eventType:
        WorldEventType;


    payload:
        unknown;


    evidenceId?:
        string;


    timestamp:
        number;

}