export interface OperationalKnowledgeRecord {


    knowledgeId:string;


    routeId:string;


    knowledgeType:string;


    confidence:number;


    maturity:string;


}



export type OperationalKnowledgeType =

    | "ROUTE_STABILITY"

    | "DELAY_BEHAVIOR"

    | "OPERATION_VARIABILITY"

    | "INSUFFICIENT_KNOWLEDGE";



export type OperationalKnowledgeMaturity =

    | "NEW"

    | "OBSERVED"

    | "ESTABLISHED"

    | "TRUSTED";
