import type {
    WorldIdentifier
} from "../events/WorldEventContract";



export type ObservationSeverity =

    | "INFO"

    | "WARNING"

    | "CRITICAL";




export interface WorldObservationContract {


    observationId:
        string;



    world:
        WorldIdentifier;



    observationType:
        string;



    severity:
        ObservationSeverity;



    description:
        string;



    evidenceId?:
        string;



    timestamp:
        number;

}