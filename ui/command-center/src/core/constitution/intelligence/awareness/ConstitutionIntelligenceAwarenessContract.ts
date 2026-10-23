export type ConstitutionIntelligenceAwarenessState =

    | "STABLE"

    | "DEGRADED"

    | "CRITICAL";



export interface ConstitutionIntelligenceAwarenessRecord {


    awarenessId:

        string;


    intelligenceState:

        ConstitutionIntelligenceAwarenessState;


    moduleCount:

        number;


    healthyModuleCount:

        number;


    degradedModuleCount:

        number;


    criticalModuleCount:

        number;


    confidence:

        number;


    generatedAt:

        number;

}