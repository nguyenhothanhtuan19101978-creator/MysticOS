export type ConstitutionRuleType =

    | "MANDATORY"

    | "RECOMMENDED"

    | "RESTRICTED";





export interface ConstitutionRule {


    id:string;



    type:

        ConstitutionRuleType;



    title:string;



    statement:string;



    sourcePrincipleId:string;



    priority:number;



    createdAt:number;



}

