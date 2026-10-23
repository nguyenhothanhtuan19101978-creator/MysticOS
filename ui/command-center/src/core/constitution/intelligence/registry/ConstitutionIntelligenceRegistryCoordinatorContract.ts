import type {

    ConstitutionIntelligenceRegistryEntry

} from "./ConstitutionIntelligenceRegistryContract";


import type {

    ConstitutionIntelligenceDependency

} from "./ConstitutionIntelligenceDependencyContract";


import type {

    ConstitutionIntelligenceHealthRecord

} from "./ConstitutionIntelligenceHealthContract";



export interface ConstitutionIntelligenceRegistrySnapshot {


    modules:

        ConstitutionIntelligenceRegistryEntry[];


    dependencies:

        ConstitutionIntelligenceDependency[];


    health:

        ConstitutionIntelligenceHealthRecord[];


    generatedAt:

        number;

}