export type GovernancePrincipleType =

    | "ARCHITECTURE"

    | "QUALITY"

    | "SECURITY"

    | "PROCESS";





export interface GovernancePrinciple {


    id:string;



    type:

        GovernancePrincipleType;



    title:string;



    statement:string;



    confidence:number;



    sourceKnowledgeId:string;



    createdAt:number;



}

