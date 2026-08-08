import type {
    FounderEmergencyResponseAssessment
} from "./FounderEmergencyResponseIntelligenceContract";

import type {
    FounderEmergencyEvidenceRecord
} from "./FounderEmergencyResponseEvidenceLedger";


export interface FounderEmergencyDashboardState {

    scenario:
        FounderEmergencyResponseAssessment["scenario"];


    severity:
        FounderEmergencyResponseAssessment["severity"];


    responseOptions:
        string[];


    evidenceCount:
        number;


    requiresFounderDecision:
        boolean;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderEmergencyCommandCenterAdapter {


    map(

        assessment:
            FounderEmergencyResponseAssessment,

        evidence:
            FounderEmergencyEvidenceRecord[]

    ):
        FounderEmergencyDashboardState {


        return {

            scenario:
                assessment.scenario,


            severity:
                assessment.severity,


            responseOptions:
                assessment.responseOptions,


            evidenceCount:
                evidence.length,


            requiresFounderDecision:
                assessment.requiresFounderDecision,


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}