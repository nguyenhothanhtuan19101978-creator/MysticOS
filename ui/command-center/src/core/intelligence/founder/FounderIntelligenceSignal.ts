export interface FounderIntelligenceSignal {

    category:
        | "ARCHITECTURE"
        | "RISK"
        | "REFACTOR"
        | "MIGRATION"
        | "OPTIMIZATION";


    title:string;

    summary:string;


    confidence:number;


    impact:
        | "LOW"
        | "MEDIUM"
        | "HIGH";


    evidence:string[];


    recommendedAction?:string;

}