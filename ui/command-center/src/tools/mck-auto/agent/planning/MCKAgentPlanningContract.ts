export type MCKPlanPriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface MCKAgentPlanStep {


    stepId:

        string;


    action:

        string;


    description:

        string;


    priority:

        MCKPlanPriority;

}



export interface MCKAgentExecutionPlan {


    planId:

        string;


    mckId:

        string;


    objective:

        string;


    steps:

        MCKAgentPlanStep[];


    confidence:

        number;


    createdAt:

        number;

}