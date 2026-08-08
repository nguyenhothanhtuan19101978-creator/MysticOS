export type ReflectionGovernancePriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionReflectionGovernanceEvidence {


    evidenceId:

        string;


    constitutionId:

        string;


    priority:

        ReflectionGovernancePriority;


    reflectionStatus:

        string;


    intelligenceScore:

        number;


    summary:

        string;


    createdAt:

        number;

}