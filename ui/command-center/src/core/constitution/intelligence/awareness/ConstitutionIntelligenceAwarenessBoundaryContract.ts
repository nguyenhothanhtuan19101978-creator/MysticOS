export type ConstitutionAwarenessOperation =

    | "OBSERVE"

    | "CREATE_EVIDENCE"

    | "REQUEST_REVIEW"

    | "MUTATE";


export interface ConstitutionIntelligenceAwarenessBoundaryResult {


    operation:

        ConstitutionAwarenessOperation;


    allowed:

        boolean;


    reason:

        string;


    evaluatedAt:

        number;

}