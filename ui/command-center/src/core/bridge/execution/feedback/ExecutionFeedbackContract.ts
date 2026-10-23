/**
 * MCK-BRIDGE-002.4.1
 * Machine Execution Feedback Contract
 */


export interface ExecutionFeedbackContract {


    executionId:
        string;


    commandId:
        string;


    status:
        "SUCCESS"
        | "FAILED"
        | "PARTIAL";


    output:
        string;


    executedAt:
        string;


    evidenceId?:
        string;

}