import type {
    RuntimeDispatchResult
} from "../runtime/FounderRuntimeCommandDispatcher";


import {
    FounderCommandExecutionLifecycle
} from "./FounderCommandExecutionLifecycle";


import {
    FounderCommandExecutionReceipt
} from "./FounderCommandExecutionReceipt";



export class FounderCommandRuntimeEvidenceBridge {


    private readonly lifecycle =
        new FounderCommandExecutionLifecycle();



    bind(
        dispatch: RuntimeDispatchResult
    ) {


        const receipt =
            FounderCommandExecutionReceipt.create({

                commandId:
                    dispatch.commandId,

                executor:
                    dispatch.source,

                intent:
                    dispatch.reason,

                timestamp:
                    Date.now()

            });



        return this.lifecycle.complete(
            receipt
        );

    }

}
