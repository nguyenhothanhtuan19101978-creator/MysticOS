import type {
    ExecutionTaskContract
} from "../contract/ExecutionTaskContract";


import type {
    ExecutionEvidenceContract
} from "../contract/ExecutionEvidenceContract";


import type {
    ExecutionGovernanceContract,
    ExecutionGovernanceResult
}
from "./ExecutionGovernanceContract";



export class ExecutionGovernanceGate

    implements ExecutionGovernanceContract {



    private state:

        "READY" |
        "APPROVED" |
        "REJECTED" = "READY";



    validateExecution(

        task: ExecutionTaskContract,

        evidence: ExecutionEvidenceContract

    ): ExecutionGovernanceResult {



        const confidence =

            Math.min(

                evidence.confidence,

                this.priorityConfidence(task.priority)

            );



        if (

            evidence.status === "COMPLETED"

            &&

            confidence >= 0.7

            &&

            task.steps.length > 0

        ) {


            this.state =
                "APPROVED";



            return {


                approved: true,


                confidence,


                reason:
                    "Execution satisfies governance requirements",


                timestamp:
                    Date.now()
            };
        }



        this.state =
            "REJECTED";



        return {


            approved: false,


            confidence,


            reason:
                "Execution failed governance validation",


            timestamp:
                Date.now()
        };
    }




    getGovernanceState():

        "READY" |
        "APPROVED" |
        "REJECTED" {


        return this.state;
    }




    private priorityConfidence(

        priority:
            "LOW" |
            "MEDIUM" |
            "HIGH" |
            "CRITICAL"

    ): number {


        switch(priority) {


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