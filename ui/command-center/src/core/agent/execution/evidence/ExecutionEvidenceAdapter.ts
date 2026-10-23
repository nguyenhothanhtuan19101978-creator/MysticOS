import type {
    ExecutionEvidenceContract
} from "../contract/ExecutionEvidenceContract";


import type {
    ExecutionEvidenceAdapterContract
}
from "./ExecutionEvidenceAdapterContract";



export class ExecutionEvidenceAdapter

    implements ExecutionEvidenceAdapterContract {



    private readonly history:
        ExecutionEvidenceContract[] = [];



    captureExecutionEvidence(
        evidence: ExecutionEvidenceContract
    ): ExecutionEvidenceContract {


        const recordedEvidence:
            ExecutionEvidenceContract = {


                ...evidence,


                executionTrace: [

                    ...evidence.executionTrace,

                    "Evidence captured",

                    "Execution history updated"

                ],


                timestamp:
                    Date.now()
            };



        this.history.push(
            recordedEvidence
        );



        return recordedEvidence;
    }



    getEvidenceHistory():

        ExecutionEvidenceContract[] {


        return [
            ...this.history
        ];
    }
}