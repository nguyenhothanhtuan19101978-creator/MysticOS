export type FounderEmergencySeverity =
    | "NORMAL"
    | "WARNING"
    | "SEVERE"
    | "CRITICAL";


export type FounderEmergencyScenarioType =
    | "RUNTIME_FAILURE"
    | "GOVERNANCE_RISK"
    | "SECURITY_EVENT"
    | "CONTINUITY_RISK";



export interface FounderEmergencySignal {

    source:
        string;


    scenario:
        FounderEmergencyScenarioType;


    description:
        string;


    severity:
        FounderEmergencySeverity;


    timestamp:
        number;
}



export interface FounderEmergencyResponseAssessment {


    severity:
        FounderEmergencySeverity;


    scenario:
        FounderEmergencyScenarioType;


    signals:
        FounderEmergencySignal[];


    responseOptions:
        string[];


    requiresFounderDecision:
        boolean;


    authority:
        "FOUNDER";


    timestamp:
        number;
}