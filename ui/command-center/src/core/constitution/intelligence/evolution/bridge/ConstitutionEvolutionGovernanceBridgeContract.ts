export type EvolutionGovernancePriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionEvolutionGovernanceEvidence {


    evidenceId:

        string;


    constitutionId:

        string;


    priority:

        EvolutionGovernancePriority;


    maturityStatus:

        string;


    maturityIndex:

        number;


    summary:

        string;


    createdAt:

        number;

}