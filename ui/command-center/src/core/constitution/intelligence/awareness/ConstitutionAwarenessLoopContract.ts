export type ConstitutionAwarenessState =

    | "STABLE"

    | "DEGRADING"

    | "IMPROVING";



export interface ConstitutionAwarenessSnapshot {


    snapshotId:

        string;


    constitutionId:

        string;


    health:

        string;


    confidence:

        number;


    evidenceCount:

        number;


    state:

        ConstitutionAwarenessState;


    timestamp:

        number;

}



export interface ConstitutionAwarenessTrend {


    constitutionId:

        string;


    previousHealth:

        string;


    currentHealth:

        string;


    transition:

        ConstitutionAwarenessState;


    generatedAt:

        number;

}