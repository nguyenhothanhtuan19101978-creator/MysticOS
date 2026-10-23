export type ReflectionStatus =

    | "SUCCESS"

    | "PARTIAL"

    | "DEVIATION";



export interface ConstitutionReflectionInsight {


    entityId:

        string;


    planId:

        string;


    status:

        ReflectionStatus;


    summary:

        string;


    confidence:

        number;


    createdAt:

        number;

}