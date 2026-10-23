export type ConstitutionHealthState =

    | "HEALTHY"

    | "WARNING"

    | "CRITICAL";



export interface ConstitutionStatusSnapshot {


    constitutionId:

        string;


    version:

        string;


    ruleCount:

        number;


    active:

        boolean;


    health:

        ConstitutionHealthState;


    timestamp:

        number;

}