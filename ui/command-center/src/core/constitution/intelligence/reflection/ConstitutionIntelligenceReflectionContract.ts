export type ConstitutionIntelligenceReflectionStatus =

    | "HEALTHY"

    | "WARNING"

    | "DEGRADED"

    | "CRITICAL";



export type ConstitutionIntelligenceReflectionState =

    | "INSIGHTFUL"

    | "NEEDS_REVIEW"

    | "UNSTABLE";





export interface ConstitutionReflectionMetric {


    metricId: string;


    name: string;


    description?: string;


    value: number;


    confidence?: number;


    timestamp?: number;

}





export interface ConstitutionIntelligenceReflectionReport {


    constitutionId: string;


    status: ConstitutionIntelligenceReflectionStatus;


    intelligenceScore: number;


    metrics: ConstitutionReflectionMetric[];


    recommendation: string;


    generatedAt: number;



    reflectionId?: string;


    awarenessId?: string;


    reflectionState?: ConstitutionIntelligenceReflectionState;


    observationSummary?: string;


    learningSignal?: string;


    confidence?: number;


    createdAt?: number;

}





export interface ConstitutionIntelligenceReflectionRecord {


    reflectionId: string;


    awarenessId: string;


    reflectionState: ConstitutionIntelligenceReflectionState;


    observationSummary: string;


    learningSignal: string;


    confidence: number;


    createdAt: number;

}