import type {

    ConstitutionIntelligenceRegistryEntry

} from "./ConstitutionIntelligenceRegistryContract";



export interface ConstitutionIntelligenceRegistrationRequest {


    moduleId:

        string;


    moduleName:

        string;


    domain:

        string;


    version:

        string;


    capabilities:

        string[];


    confidence:

        number;

}



export interface ConstitutionIntelligenceRegistrationResult {


    registered:

        boolean;


    entry:

        ConstitutionIntelligenceRegistryEntry;


    registrationTimestamp:

        number;

}