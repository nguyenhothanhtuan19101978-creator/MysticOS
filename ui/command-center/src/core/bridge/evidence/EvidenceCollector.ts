import type {
    RuntimeResultContract
}
from "../contracts/RuntimeResultContract";


import type {
    EvidenceFeedbackContract
}
from "../contracts/EvidenceFeedbackContract";


export class EvidenceCollector {


    collect(
        result:RuntimeResultContract
    )
    :
    EvidenceFeedbackContract
    {

        return {

            evidenceId:
            `EVD-${Date.now()}`,

            executionId:
            result.executionId,

            status:
            result.success
            ? "SUCCESS"
            : "FAILED",

            summary:
            result.summary,

            timestamp:
            Date.now()

        };

    }


}
