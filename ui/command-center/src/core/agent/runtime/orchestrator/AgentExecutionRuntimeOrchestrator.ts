import type {
    AgentExecutionRuntimeContract
} from "../contract/AgentExecutionRuntimeContract";


import type {
    AgentExecutionContextContract
} from "../contract/AgentExecutionContextContract";


import type {
    AgentExecutionResultContract
} from "../contract/AgentExecutionResultContract";


import {
    ExecutionIntelligenceEngine
} from "../../execution/engine/ExecutionIntelligenceEngine";


import type {
    ExecutionTaskContract
} from "../../execution/contract/ExecutionTaskContract";



export class AgentExecutionRuntimeOrchestrator

    implements AgentExecutionRuntimeContract {



    private state:

        "IDLE" |
        "RUNNING" |
        "COMPLETED" |
        "FAILED" = "IDLE";



    private readonly executionEngine:
        ExecutionIntelligenceEngine;



    constructor(

        executionEngine?:
            ExecutionIntelligenceEngine

    ) {

        this.executionEngine =
            executionEngine ??
            new ExecutionIntelligenceEngine();
    }



    startExecution(

        context:
            AgentExecutionContextContract

    ): AgentExecutionResultContract {



        this.state =
            "RUNNING";



        try {



            const task:
                ExecutionTaskContract = {


                    id:
                        `task-${Date.now()}`,


                    planId:
                        context.planId,


                    objective:
                        `Execute goal ${context.goalId}`,


                    steps: [

                        "Prepare execution context",

                        "Execute agent task",

                        "Collect execution result"

                    ],


                    priority:
                        "HIGH",


                    createdAt:
                        Date.now()
                };



            const evidence =
                this.executionEngine.executeTask(task);



            if (
                evidence.status === "FAILED"
            ) {


                this.state =
                    "FAILED";


                return {


                    runtimeId:
                        context.runtimeId,


                    status:
                        "FAILED",


                    confidence:
                        evidence.confidence,


                    message:
                        "Execution failed",


                    completedAt:
                        Date.now()
                };
            }



            this.state =
                "COMPLETED";



            return {


                runtimeId:
                    context.runtimeId,


                status:
                    "COMPLETED",


                confidence:
                    evidence.confidence,


                message:
                    "Execution completed successfully",


                completedAt:
                    Date.now()
            };



        } catch(error) {


            this.state =
                "FAILED";


            return {


                runtimeId:
                    context.runtimeId,


                status:
                    "FAILED",


                confidence:
                    0,


                message:
                    String(error),


                completedAt:
                    Date.now()
            };
        }
    }




    getRuntimeState():

        "IDLE" |
        "RUNNING" |
        "COMPLETED" |
        "FAILED" {


        return this.state;
    }
}