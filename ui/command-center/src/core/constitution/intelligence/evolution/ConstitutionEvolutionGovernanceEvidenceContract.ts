export type EvolutionGovernanceEvidenceLevel =

    | "INFORMATIONAL"

    | "REVIEW"

    | "CRITICAL";



export interface ConstitutionEvolutionGovernanceEvidence {


    constitutionId:

        string;


    proposalId:

        string;


    impactLevel:

        string;


    riskLevel:

        string;


    evidenceLevel:

        EvolutionGovernanceEvidenceLevel;


    summary:

        string;


    confidence:

        number;


    createdAt:

        number;

}