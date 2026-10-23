import type {
    ExecutionTaskContract
} from "./ExecutionTaskContract";


import type {
    ExecutionEvidenceContract
} from "./ExecutionEvidenceContract";



export interface ExecutionIntelligenceContract {


    executeTask(
        task: ExecutionTaskContract
    ): ExecutionEvidenceContract;



    getExecutionState():

        "IDLE" |
        "EXECUTING" |
        "COMPLETED" |
        "FAILED";
}