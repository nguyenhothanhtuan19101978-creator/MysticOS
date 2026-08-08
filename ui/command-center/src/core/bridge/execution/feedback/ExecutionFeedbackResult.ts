/**
 * MCK-BRIDGE-002.4.1
 * Machine Execution Feedback Result
 */


export type FeedbackProcessingStatus =
    | "ACCEPTED"
    | "REJECTED";


export interface ExecutionFeedbackResult {


    executionId:
        string;


    status:
        FeedbackProcessingStatus;


    reason:
        string;


    timestamp:
        string;

}