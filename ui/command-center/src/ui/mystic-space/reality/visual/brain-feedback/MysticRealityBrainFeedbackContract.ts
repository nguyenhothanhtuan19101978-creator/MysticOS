export type BrainFeedbackType =

    | "STATE_UPDATE"
    | "VISUAL_ADAPTATION"
    | "RECOVERY"
    | "EVOLUTION";



export interface BrainFeedbackSignal {


    type:
    BrainFeedbackType;


    source:
    "MYSTIC_BRAIN";


    confidence:
    number;


    payload:
    unknown;

}



export interface RealityBrainFeedbackInput {


    realityId:
    string;


    feedback:
    BrainFeedbackSignal[];

}



export interface RealityBrainFeedbackProjection {


    realityId:
    string;


    feedbackCount:
    number;


    projectionReady:
    boolean;


    visualState:
    string;


    evidence:
    unknown;


    timestamp:
    number;

}