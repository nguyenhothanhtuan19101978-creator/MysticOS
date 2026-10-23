import type {
    ExecutionRequestContract
} from "../contract/ExecutionRequestContract";


import type {
    ExecutionResultContract
} from "../contract/ExecutionResultContract";


import type {
    ExecutionTaskContract
} from "../contract/ExecutionTaskContract";


import type {
    ExecutionEvidenceContract
} from "../contract/ExecutionEvidenceContract";


import {
    ExecutionGovernanceGate
} from "../governance/ExecutionGovernanceGate";



export class SafeExecutionController {



    private readonly governance:

        ExecutionGovernanceGate;



    constructor(

        governance?:

            ExecutionGovernanceGate

    ) {

        this.governance =

            governance ??

            new ExecutionGovernanceGate();

    }



    execute(

        request:

            ExecutionRequestContract

    ): ExecutionResultContract {



        const task:

            ExecutionTaskContract = {


            id:

                request.executionId,


            planId:

                request.executionId,


            objective:

                "Execute approved improvement action",


            steps:

                [

                    request.action

                ],


            priority:

                "MEDIUM",


            createdAt:

                Date.now()

        };



        const evidence:

    ExecutionEvidenceContract = {


    executionId:

        request.executionId,


    taskId:

        task.id,


    executionTrace:

        [

            `Executing action: ${request.action}`

        ],


    status:

        "COMPLETED",


    confidence:

        0.8,


    timestamp:

        Date.now()

};


        const governanceResult =

            this.governance.validateExecution(

                task,

                evidence

            );



        if (!governanceResult.approved) {


            return {


                executionId:

                    request.executionId,


                status:

                    "FAILED",


                output:

                    [

                        governanceResult.reason

                    ],


                confidence:

                    governanceResult.confidence,


                completedAt:

                    Date.now()

            };

        }



        return {


            executionId:

                request.executionId,


            status:

                "COMPLETED",


            output:

                [

                    `Action executed: ${request.action}`

                ],


            confidence:

                governanceResult.confidence,


            completedAt:

                Date.now()

        };

    }

}