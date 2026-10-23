import type {
    FounderCommandEvidenceRecord
} from "./FounderSovereigntyCommandEvidenceLedger";


export interface FounderSovereigntyDashboardState {


    latestCommand:
        string;


    accepted:
        boolean;


    evidenceCount:
        number;


    latestReason:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderSovereigntyCommandCenterSurface {



    present(

        evidence:
            FounderCommandEvidenceRecord[]

    ):
        FounderSovereigntyDashboardState {


        const latest =
            evidence[
                evidence.length - 1
            ];



        return {


            latestCommand:
                latest?.command
                ??
                "NO_COMMAND",



            accepted:
                latest?.accepted
                ??
                false,



            evidenceCount:
                evidence.length,



            latestReason:
                latest?.reason
                ??
                "Waiting for Founder command",



            authority:
                "FOUNDER",



            timestamp:
                Date.now()
        };
    }
}