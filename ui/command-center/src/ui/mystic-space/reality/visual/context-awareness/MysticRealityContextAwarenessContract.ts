export type RealityContextCategory =

    | "LOCATION"
    | "PRESENCE"
    | "ACTIVITY"
    | "ENVIRONMENT"
    | "TEMPORAL";



export interface RealityContextSignal {


    category:
    RealityContextCategory;


    value:
    string;


    confidence:
    number;


    evidence:
    unknown;

}



export interface RealityContextObservationInput {


    realityId:
    string;


    signals:
    RealityContextSignal[];

}



export interface RealityContextProjection {


    realityId:
    string;


    contextCount:
    number;


    projectionStrength:
    number;


    brainTransferReady:
    boolean;


    contextSurface:
    RealityContextSignal[];


    timestamp:
    number;

}