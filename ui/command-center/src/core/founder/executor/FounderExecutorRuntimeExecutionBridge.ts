import type {
    FounderExecutorContract
} from "./FounderExecutorContract";


import type {
    FounderExecutorRuntimeRequest
} from "./FounderExecutorRuntimeRequest";


import type {
    FounderExecutorResult
} from "./FounderExecutorResult";



export class FounderExecutorRuntimeExecutionBridge {


    static execute(
        executor: FounderExecutorContract,
        request: FounderExecutorRuntimeRequest
    ): FounderExecutorResult {


        return executor.execute({

            commandId:
                request.commandId,


            intent:
                "Founder runtime execution",


            timestamp:
                Date.now()

        });

    }

}