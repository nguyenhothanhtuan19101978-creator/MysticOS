export interface ConstitutionPlanStep {


    stepId:

        string;


    description:

        string;


    purpose:

        string;


}



export interface ConstitutionPlan {


    planId:

        string;


    entityId:

        string;


    objective:

        string;


    steps:

        ConstitutionPlanStep[];


    confidence:

        number;


    createdAt:

        number;

}