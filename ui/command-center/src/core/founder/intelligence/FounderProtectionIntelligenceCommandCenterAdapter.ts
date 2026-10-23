import type {
    FounderProtectionAssessment
} from "./FounderProtectionIntelligenceContract";

import type {
    FounderProtectionEvidenceRecord
} from "./FounderProtectionIntelligenceEvidenceLedger";


export interface FounderProtectionDashboardState {

    riskLevel:
        FounderProtectionAssessment["riskLevel"];


    confidence:
        number;


    recommendation:
        string;


    evidenceCount:
        number;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderProtectionIntelligenceCommandCenterAdapter {


    map(

        assessment:
            FounderProtectionAssessment,

        evidence:
            FounderProtectionEvidenceRecord[]

    ):
        FounderProtectionDashboardState {


        return {

            riskLevel:
                assessment.riskLevel,


            confidence:
                assessment.confidence,


            recommendation:
                assessment.recommendation,


            evidenceCount:
                evidence.length,


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}