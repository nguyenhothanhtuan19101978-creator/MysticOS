export interface RealitySignal {


    source:
    string;


    category:
    "VISUAL"
    | "RUNTIME"
    | "USER"
    | "ENVIRONMENT";


    intensity:
    number;


    evidence:
    unknown;

}



export interface RealityResonanceInput {


    realityId:
    string;


    signals:
    RealitySignal[];

}



export interface RealityResonanceOutput {


    realityId:
    string;


    signalCount:
    number;


    resonanceLevel:
    number;


    brainReady:
    boolean;


    observationSummary:
    string;


    timestamp:
    number;

}