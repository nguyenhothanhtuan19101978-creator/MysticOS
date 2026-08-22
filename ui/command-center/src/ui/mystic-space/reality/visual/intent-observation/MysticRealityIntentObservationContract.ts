export type IntentSignalSource =

    | "USER"
    | "SYSTEM"
    | "ENVIRONMENT"
    | "FOUNDER";



export interface RealityIntentSignal {


    source:
    IntentSignalSource;


    context:
    string;


    activityLevel:
    number;


    evidence:
    unknown;

}



export interface RealityIntentObservationInput {


    realityId:
    string;


    signals:
    RealityIntentSignal[];

}



export interface RealityIntentObservationOutput {


    realityId:
    string;


    candidates:
    number;


    observationStrength:
    number;


    brainTransferReady:
    boolean;


    evidence:
    unknown;


    timestamp:
    number;

}