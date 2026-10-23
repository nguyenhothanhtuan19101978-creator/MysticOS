export type ReflectionType =

    | "SUCCESS_PATTERN"

    | "FAILURE_PATTERN"

    | "IMPROVEMENT_LESSON";




export interface GovernanceReflection {


    id:string;


    decisionId:string;


    type:ReflectionType;


    insight:string;


    confidence:number;


    timestamp:number;


}

