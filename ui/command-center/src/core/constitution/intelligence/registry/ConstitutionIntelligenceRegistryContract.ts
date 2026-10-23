export type ConstitutionIntelligenceModuleStatus =

    | "ACTIVE"

    | "DEGRADED"

    | "DISABLED";



export interface ConstitutionIntelligenceRegistryEntry {


    moduleId:

        string;


    moduleName:

        string;


    domain:

        string;


    version:

        string;


    status:

        ConstitutionIntelligenceModuleStatus;


    capabilities:

        string[];


    confidence:

        number;


    registeredAt:

        number;

}