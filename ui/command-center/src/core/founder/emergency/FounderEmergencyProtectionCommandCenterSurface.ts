import type {
    FounderEmergencyProtectionEvidenceRecord
} from "./FounderEmergencyProtectionEvidenceLedger";


export interface FounderEmergencyProtectionSurfaceState {


    action:
        string;


    status:
        "PROTECTED"
        | "BLOCKED"
        | "PENDING";


    evidenceCount:
        number;


    latestReason:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderEmergencyProtectionCommandCenterSurface {


    present(
        evidence:
            FounderEmergencyProtectionEvidenceRecord[]
    ):
        FounderEmergencyProtectionSurfaceState {


        const latest =
            evidence[
                evidence.length - 1
            ];



        return {

            action:
                latest?.action
                ??
                "NO_ACTION",


            status:
                latest?.status
                ??
                "PENDING",


            evidenceCount:
                evidence.length,


            latestReason:
                latest?.reason
                ??
                "Waiting for Founder decision",


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}