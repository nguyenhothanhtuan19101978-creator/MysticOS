export type ConstitutionRiskLevel =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionRiskSignal {


    signalId:

        string;


    source:

        string;


    description:

        string;


    severity:

        ConstitutionRiskLevel;


    timestamp:

        number;

}



export interface ConstitutionViolationPrediction {


    constitutionId:

        string;


    riskLevel:

        ConstitutionRiskLevel;


    violationProbability:

        number;


    signals:

        ConstitutionRiskSignal[];


    recommendation:

        string;


    generatedAt:

        number;

}