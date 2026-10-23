export type EvolutionRiskLevel =

    | "SAFE"

    | "CAUTION"

    | "CRITICAL";



export interface ConstitutionEvolutionRiskAssessment {


    constitutionId:

        string;


    proposalId:

        string;


    impactLevel:

        string;


    riskLevel:

        EvolutionRiskLevel;


    riskFactors:

        string[];


    confidence:

        number;


    createdAt:

        number;

}