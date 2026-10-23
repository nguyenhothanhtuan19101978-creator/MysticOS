export interface EvidenceFeedbackContract {

    evidenceId:string;

    executionId:string;

    status:
        | "SUCCESS"
        | "FAILED";

    summary:string;

    timestamp:number;

}
