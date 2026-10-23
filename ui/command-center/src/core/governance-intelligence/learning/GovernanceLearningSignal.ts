export type GovernanceLearningType =

    | "QUALITY_IMPROVED"

    | "RISK_DETECTED"

    | "PREDICTION_CORRECT"

    | "PREDICTION_FAILED";




export interface GovernanceLearningSignal {


    id:string;


    decisionId:string;


    type:GovernanceLearningType;


    weight:number;


    description:string;


    timestamp:number;


}

