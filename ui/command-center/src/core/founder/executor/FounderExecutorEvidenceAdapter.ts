import type {
    FounderExecutorResult
}
from "./FounderExecutorResult";


import type {
    FounderExecutorEvidence
}
from "./FounderExecutorEvidence";


export class FounderExecutorEvidenceAdapter {


    static create(
        result: FounderExecutorResult
    ): FounderExecutorEvidence {


        return {

            commandId:
                result.commandId,


            executorId:
                result.executorId,


            accepted:
                result.executed,


            message:
                result.message,


            timestamp:
                Date.now()

        };

    }

}
