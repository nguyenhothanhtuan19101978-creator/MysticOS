export type ConstitutionIntelligenceAwarenessEvidenceType =

    | "HEALTH_OBSERVATION"

    | "MODULE_REGISTRY"

    | "DEPENDENCY_ANALYSIS";



export interface ConstitutionIntelligenceAwarenessEvidence {


    evidenceId:

        string;


    awarenessId:

        string;


    evidenceType:

        ConstitutionIntelligenceAwarenessEvidenceType;


    sourceModuleCount:

        number;


    confidence:

        number;


    summary:

        string;


    createdAt:

        number;

}