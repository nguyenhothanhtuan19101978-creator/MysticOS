export type MCKPlannerDecision =
    | "EXECUTE_NEXT_STEP"
    | "WAIT_FOR_APPROVAL"
    | "COMPLETE_MCK"
    | "RECOVER";


export interface MCKPlannerContext {


    mckId:
        string;


    currentStep:
        string;


    completedSteps:
        string[];


    governanceApproved:
        boolean;


    executionHealthy:
        boolean;


    timestamp:
        number;

}



export interface MCKPlannerResult {


    decision:
        MCKPlannerDecision;


    nextStep:
        string;


    reason:
        string;


    timestamp:
        number;

}