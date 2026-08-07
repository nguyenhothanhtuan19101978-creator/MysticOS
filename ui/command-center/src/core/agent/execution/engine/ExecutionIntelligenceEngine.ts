import type {
    ExecutionIntelligenceContract
} from "../contract/ExecutionIntelligenceContract";


import type {
    ExecutionTaskContract
} from "../contract/ExecutionTaskContract";


import type {
    ExecutionEvidenceContract
} from "../contract/ExecutionEvidenceContract";



export class ExecutionIntelligenceEngine
    implements ExecutionIntelligenceContract {


    private state:
        "IDLE" |
        "EXECUTING" |
        "COMPLETED" |
        "FAILED" = "IDLE";



    executeTask(
        task: ExecutionTaskContract
    ): ExecutionEvidenceContract {


        this.state = "EXECUTING";


        if (
            !task.objective.trim() ||
            task.steps.length === 0
        ) {

            this.state = "FAILED";


            return {

                executionId:
                    `execution-${Date.now()}`,

                taskId:
                    task.id,

                status:
                    "FAILED",

                confidence:
                    0,

                executionTrace: [

                    "Execution rejected",

                    "Invalid task definition"

                ],

                timestamp:
                    Date.now()
            };
        }



        const evidence:
            ExecutionEvidenceContract = {


                executionId:
                    `execution-${Date.now()}`,


                taskId:
                    task.id,


                status:
                    "COMPLETED",


                confidence:
                    this.calculateConfidence(task),


                executionTrace: [

                    "Execution task received",

                    "Execution sequence initialized",

                    "Execution completed"

                ],


                timestamp:
                    Date.now()
            };



        this.state =
            "COMPLETED";


        return evidence;
    }



    getExecutionState():

        "IDLE" |
        "EXECUTING" |
        "COMPLETED" |
        "FAILED" {

        return this.state;
    }



    private calculateConfidence(
        task: ExecutionTaskContract
    ): number {


        switch(task.priority) {


            case "CRITICAL":
                return 0.95;


            case "HIGH":
                return 0.85;


            case "MEDIUM":
                return 0.75;


            default:
                return 0.65;
        }
    }
}