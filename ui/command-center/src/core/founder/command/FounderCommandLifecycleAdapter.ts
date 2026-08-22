import type {
    FounderExecutionResult
} from "./FounderCommandExecutionGateway";


import {
    FounderCommandExecutionLifecycle
} from "./FounderCommandExecutionLifecycle";


import {
    FounderCommandExecutionReceipt
} from "./FounderCommandExecutionReceipt";


import type {
    ExecutorRequest
} from "./FounderCommandExecutorBridge";


export class FounderCommandLifecycleAdapter {


    private readonly lifecycle =
        new FounderCommandExecutionLifecycle();



    complete(
        result: FounderExecutionResult
    ) {


        const request: ExecutorRequest = {

            commandId:
                result.commandId,

            executor:
                "FOUNDER",

            intent:
                result.action,

            timestamp:
                Date.now()

        };


        const receipt =
            FounderCommandExecutionReceipt.create(
                request
            );


        return this.lifecycle.complete(
            receipt
        );

    }


}
