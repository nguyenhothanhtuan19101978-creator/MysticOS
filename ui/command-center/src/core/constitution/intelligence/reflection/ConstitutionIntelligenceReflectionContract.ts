export type ReflectionHealthStatus =

    | "HEALTHY"

    | "WARNING"

    | "DEGRADED";



export interface ConstitutionReflectionMetric {


    metricId:

        string;


    name:

        string;


    value:

        number;


    description:

        string;


    timestamp:

        number;

}



export interface ConstitutionIntelligenceReflectionReport {


    constitutionId:

        string;


    status:

        ReflectionHealthStatus;


    intelligenceScore:

        number;


    metrics:

        ConstitutionReflectionMetric[];


    recommendation:

        string;


    generatedAt:

        number;

}