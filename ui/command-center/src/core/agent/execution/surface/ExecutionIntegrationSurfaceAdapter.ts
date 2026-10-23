import type {
    ExecutionRequestContract
} from "../contract/ExecutionRequestContract";


import type {
    ExecutionResultContract
} from "../contract/ExecutionResultContract";


import {
    SafeExecutionController
} from "../controller/SafeExecutionController";


import {
    ExecutionEvidenceRuntimeBridge
} from "../evidence/ExecutionEvidenceRuntimeBridge";



export class ExecutionIntegrationSurfaceAdapter {



    private readonly controller:

        SafeExecutionController;



    private readonly evidenceBridge:

        ExecutionEvidenceRuntimeBridge;



    constructor(

        controller?:

            SafeExecutionController,


        evidenceBridge?:

            ExecutionEvidenceRuntimeBridge

    ) {


        this.controller =

            controller ??

            new SafeExecutionController();



        this.evidenceBridge =

            evidenceBridge ??

            new ExecutionEvidenceRuntimeBridge();

    }



    execute(

        request:

            ExecutionRequestContract

    ): ExecutionResultContract {



        const result =

            this.controller.execute(

                request

            );



        this.evidenceBridge.capture({


            executionId:

                result.executionId,


            taskId:

                request.executionId,


            executionTrace:

                result.output,


            status:

                result.status === "COMPLETED"

                    ? "COMPLETED"

                    : result.status === "FAILED"

                        ? "FAILED"

                        : "RUNNING",


            confidence:

                result.confidence,


            timestamp:

                Date.now()

        });



        return result;

    }

}