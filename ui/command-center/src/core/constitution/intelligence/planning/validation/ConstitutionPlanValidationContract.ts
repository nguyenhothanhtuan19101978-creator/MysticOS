export type PlanValidationStatus =

    | "VALID"

    | "REVIEW_REQUIRED"

    | "INVALID";



export interface ConstitutionPlanValidation {


    planId:

        string;


    status:

        PlanValidationStatus;


    confidence:

        number;


    reasons:

        string[];


    createdAt:

        number;

}