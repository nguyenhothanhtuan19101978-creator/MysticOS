export type AgentExecutionLifecycleState =

    "CREATED" |
    "PLANNING" |
    "READY" |
    "EXECUTING" |
    "COMPLETED" |
    "FAILED" |
    "LEARNED";



export interface AgentExecutionLifecycleTransitionRequest {


    runtimeId: string;


    from:

        AgentExecutionLifecycleState;



    to:

        AgentExecutionLifecycleState;



    timestamp: number;
}



export interface AgentExecutionLifecycleTransitionResult {


    success: boolean;


    runtimeId: string;


    previousState:

        AgentExecutionLifecycleState;



    currentState:

        AgentExecutionLifecycleState;



    reason: string;



    timestamp: number;
}



export interface AgentExecutionLifecycleContract {


    transition(

        request:
            AgentExecutionLifecycleTransitionRequest

    ): AgentExecutionLifecycleTransitionResult;



    getState():

        AgentExecutionLifecycleState;
}