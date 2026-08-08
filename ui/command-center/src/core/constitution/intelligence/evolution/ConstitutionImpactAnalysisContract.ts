export type ConstitutionImpactLevel =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionImpactAnalysis {


    constitutionId:

        string;


    proposalId:

        string;


    affectedArea:

        string;


    impactLevel:

        ConstitutionImpactLevel;


    affectedComponents:

        string[];


    confidence:

        number;


    createdAt:

        number;

}