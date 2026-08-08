export type ConstitutionAwarenessRisk =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionAwarenessSignal {


    signalId:

        string;


    constitutionId:

        string;


    risk:

        ConstitutionAwarenessRisk;


    confidence:

        number;


    reason:

        string;


    timestamp:

        number;

}



export interface ConstitutionPredictiveAwarenessResult {


    constitutionId:

        string;


    risk:

        ConstitutionAwarenessRisk;


    confidence:

        number;


    signals:

        ConstitutionAwarenessSignal[];


    generatedAt:

        number;

}