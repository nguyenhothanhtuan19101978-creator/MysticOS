export type LearningPatternType =

    | "POSITIVE"

    | "IMPROVEMENT"

    | "RISK";



export interface ConstitutionLearningPattern {


    entityId:

        string;


    planId:

        string;


    type:

        LearningPatternType;


    pattern:

        string;


    confidence:

        number;


    createdAt:

        number;

}