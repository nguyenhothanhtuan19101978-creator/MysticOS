export type EvolutionImpact =

    "LOW" |
    "MEDIUM" |
    "HIGH" |
    "CRITICAL";



export interface EvolutionObservationContract {


    observationId:

        string;



    sourceAgent:

        string;



    targetArea:

        string;



    issue:

        string;



    impact:

        EvolutionImpact;



    confidence:

        number;



    timestamp:

        number;

}