import type {
    AgentExecutionContextContract
} from "./AgentExecutionContextContract";


import type {
    AgentExecutionResultContract
} from "./AgentExecutionResultContract";



export interface AgentExecutionRuntimeContract {


    startExecution(

        context:
            AgentExecutionContextContract

    ): AgentExecutionResultContract;



    getRuntimeState():

        "IDLE" |
        "RUNNING" |
        "COMPLETED" |
        "FAILED";
}