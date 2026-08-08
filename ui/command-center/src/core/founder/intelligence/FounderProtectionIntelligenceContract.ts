export type FounderRiskLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";


export interface FounderProtectionSignal {

    source:
        string;


    category:
        string;


    description:
        string;


    timestamp:
        number;
}



export interface FounderProtectionAssessment {


    riskLevel:
        FounderRiskLevel;


    confidence:
        number;


    signals:
        FounderProtectionSignal[];


    recommendation:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}