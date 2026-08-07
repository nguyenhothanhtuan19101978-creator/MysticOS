import type {
    EvidenceFeedbackContract
}
from "../contracts/EvidenceFeedbackContract";


export interface AwarenessFeedback {

    message:string;

    severity:
        | "INFO"
        | "WARNING"
        | "CRITICAL";

}



export class AwarenessFeedbackAdapter {


    adapt(
        evidence:EvidenceFeedbackContract
    )
    :
    AwarenessFeedback
    {

        return {

            message:
            `Execution ${evidence.executionId}: ${evidence.summary}`,

            severity:
            evidence.status==="SUCCESS"
            ? "INFO"
            : "WARNING"

        };

    }


}
