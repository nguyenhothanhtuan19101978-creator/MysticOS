export type LearningSourceType =

    | "EXECUTION_FEEDBACK"

    | "OBSERVATION"

    | "DECISION_RESULT";




export type LearningConfidenceLevel =

    | "LOW"

    | "MEDIUM"

    | "HIGH";





export interface WorldLearningRecord {


    learningId:
        string;



    sourceType:
        LearningSourceType;



    sourceId:
        string;



    pattern:
        string;



    insight:
        string;



    confidence:
        LearningConfidenceLevel;



    createdAt:
        number;


}





export interface WorldLearningContract {


    record:

        WorldLearningRecord;



    accepted:

        boolean;



    reason:

        string;


}