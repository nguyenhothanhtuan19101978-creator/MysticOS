export type IntelligenceEvolutionStage =

    | "FOUNDATION"

    | "GROWING"

    | "MATURE"

    | "ADVANCED";



export interface IntelligenceCapabilityMetric {


    capabilityId:

        string;


    capabilityName:

        string;


    score:

        number;


    timestamp:

        number;

}



export interface ConstitutionIntelligenceEvolutionReport {


    constitutionId:

        string;


    stage:

        IntelligenceEvolutionStage;


    maturityIndex:

        number;


    capabilities:

        IntelligenceCapabilityMetric[];


    generatedAt:

        number;

}