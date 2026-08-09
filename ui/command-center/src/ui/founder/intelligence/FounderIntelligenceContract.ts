export type FounderIntelligenceMode =

    | "DORMANT"

    | "OBSERVING"

    | "REFLECTING"

    | "PRESENTING";



export interface FounderIntelligenceContract {


    id:

        string;



    mode:

        FounderIntelligenceMode;



    awarenessLevel:

        number;



    source:

        string;



    constitutionBound:

        boolean;



    enabled:

        boolean;

}