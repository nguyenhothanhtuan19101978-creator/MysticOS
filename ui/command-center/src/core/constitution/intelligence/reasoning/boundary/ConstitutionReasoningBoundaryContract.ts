export type ReasoningBoundaryStatus =

    | "ALLOWED"

    | "REVIEW_REQUIRED"

    | "BLOCKED";



export interface ConstitutionReasoningBoundaryResult {


    entityId:

        string;


    status:

        ReasoningBoundaryStatus;


    reason:

        string;


    confidence:

        number;


    createdAt:

        number;

}