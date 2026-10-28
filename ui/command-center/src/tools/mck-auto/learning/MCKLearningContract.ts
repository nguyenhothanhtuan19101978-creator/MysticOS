export type MCKLearningOutcome =
    | "SUCCESS"
    | "FAILED"
    | "RECOVERED";


export interface MCKLearningRecord {


    recordId:
        string;


    mckId:
        string;


    outcome:
        MCKLearningOutcome;


    decision:
        string;


    confidence:
        number;


    lesson:
        string;


    timestamp:
        number;

}