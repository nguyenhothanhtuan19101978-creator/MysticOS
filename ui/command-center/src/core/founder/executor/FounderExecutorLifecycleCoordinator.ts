import type {
    FounderExecutorRequest
}
from "./FounderExecutorRequest";


import type {
    FounderExecutorResult
}
from "./FounderExecutorResult";


import {
    FounderExecutorEvidencePipeline
}
from "./FounderExecutorEvidencePipeline";



export interface FounderExecutorLifecycleResult {

    completed: boolean;

    commandId: string;

    stage: string;

    reason: string;

}



export class FounderExecutorLifecycleCoordinator {


    static execute(
        request: FounderExecutorRequest,
        executorResult: FounderExecutorResult
    ): FounderExecutorLifecycleResult {


        const evidence =
            FounderExecutorEvidencePipeline.process(
                executorResult
            );


        return {

            completed:
                evidence.accepted,

            commandId:
                request.commandId,

            stage:
                "FOUNDER_EXECUTOR_LIFECYCLE",

            reason:
                evidence.reason

        };

    }

}
