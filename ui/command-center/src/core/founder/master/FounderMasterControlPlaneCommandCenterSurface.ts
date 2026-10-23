import type {
    FounderMasterEvidenceRecord
} from "./FounderMasterControlPlaneGovernanceEvidenceLedger";


export interface FounderMasterDashboardState {


    activeDomain:
        string;


    governanceStatus:
        "STABLE"
        | "WARNING"
        | "CRITICAL";


    intent:
        string;


    evidenceCount:
        number;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderMasterControlPlaneCommandCenterSurface {



    present(

        evidence:
            FounderMasterEvidenceRecord[]

    ):
        FounderMasterDashboardState {


        const latest =
            evidence[
                evidence.length - 1
            ];



        return {


            activeDomain:
                latest?.domain
                ??
                "NONE",



            governanceStatus:
                latest?.governanceStatus
                ??
                "WARNING",



            intent:
                latest?.intent
                ??
                "Waiting for Founder Intent",



            evidenceCount:
                evidence.length,



            authority:
                "FOUNDER",



            timestamp:
                Date.now()
        };
    }
}