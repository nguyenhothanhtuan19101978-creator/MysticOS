export interface OperationalAdaptiveInsight {


    adaptiveId:string;


    routeId:string;


    adaptationType:string;


    confidence:number;


    reason:string;


}



export type OperationalAdaptiveType =

    | "CONFIDENCE_INCREASE"

    | "PATTERN_REINFORCEMENT"

    | "KNOWLEDGE_UPDATE"

    | "INSUFFICIENT_SIGNAL";
