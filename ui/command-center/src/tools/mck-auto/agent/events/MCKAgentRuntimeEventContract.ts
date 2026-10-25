export type MCKAgentRuntimeEventType =

    | "TASK_STARTED"

    | "TASK_COMPLETED"

    | "TASK_FAILED"

    | "RUNTIME_WARNING"

    | "RECOVERY_TRIGGERED";



export interface MCKAgentRuntimeEvent {


    eventId:

        string;


    type:

        MCKAgentRuntimeEventType;


    sessionId:

        string;


    mckId:

        string;


    message:

        string;


    timestamp:

        number;

}