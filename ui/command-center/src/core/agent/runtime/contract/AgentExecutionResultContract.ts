export interface AgentExecutionResultContract {


    runtimeId: string;


    status:

        "CREATED" |
        "RUNNING" |
        "COMPLETED" |
        "FAILED";



    confidence: number;


    message: string;


    completedAt: number;
}