export interface AgentRuntimeEvidenceContract {


    runtimeId: string;


    lifecycleState:

        "CREATED" |
        "PLANNING" |
        "READY" |
        "EXECUTING" |
        "COMPLETED" |
        "FAILED" |
        "LEARNED";



    event:

        string;



    confidence: number;



    trace:

        string[];



    timestamp: number;
}