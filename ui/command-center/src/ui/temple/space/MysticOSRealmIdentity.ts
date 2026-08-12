export type MysticOSRealmType =

    | "FOUNDER"

    | "INTELLIGENCE"

    | "GOVERNANCE"

    | "CONSCIOUSNESS"

    | "EVOLUTION"

    | "STRATEGY"

    | "RUNTIME";



export interface MysticOSRealmIdentity {


    id:

        string;


    type:

        MysticOSRealmType;


    name:

        string;


    description:

        string;


    symbol:

        string;

}