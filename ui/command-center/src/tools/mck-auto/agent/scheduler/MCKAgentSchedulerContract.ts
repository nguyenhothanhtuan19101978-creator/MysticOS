export type MCKSchedulerState =

    | "STOPPED"

    | "READY"

    | "RUNNING";



export interface MCKAgentScheduleRequest {


    sessionId:

        string;


    interval:

        number;


    mckId:

        string;


    timestamp:

        number;

}



export interface MCKAgentScheduleState {


    state:

        MCKSchedulerState;


    nextRunAt:

        number;


    cycleCount:

        number;


    timestamp:

        number;

}