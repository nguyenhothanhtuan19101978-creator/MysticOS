export type ConstitutionIntelligenceDependencyType =

    | "REQUIRED"

    | "OPTIONAL";



export interface ConstitutionIntelligenceDependency {


    sourceModuleId:

        string;


    targetModuleId:

        string;


    dependencyType:

        ConstitutionIntelligenceDependencyType;


    confidence:

        number;


    createdAt:

        number;

}