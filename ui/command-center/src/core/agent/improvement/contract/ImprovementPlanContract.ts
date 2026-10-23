export type ImprovementPlanPriority =

    "LOW" |
    "MEDIUM" |
    "HIGH" |
    "CRITICAL";



export type ImprovementActionType =

    "REFACTOR" |
    "OPTIMIZE" |
    "FIX" |
    "ENHANCE" |
    "ANALYZE";



export interface ImprovementAction {


    actionId:

        string;



    type:

        ImprovementActionType;



    description:

        string;



    priority:

        ImprovementPlanPriority;
}



export interface ImprovementPlanContract {


    planId:

        string;



    issueId:

        string;



    objective:

        string;



    actions:

        ImprovementAction[];



    confidence:

        number;



    createdAt:

        number;
}