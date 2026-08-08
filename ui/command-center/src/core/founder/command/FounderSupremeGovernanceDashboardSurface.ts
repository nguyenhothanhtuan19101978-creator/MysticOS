import type {
    FounderSupremeDashboardState
} from "./FounderSupremeStateCommandCenterAdapter";


export interface FounderGovernanceDashboardSurface {


    founderMode:
        FounderSupremeDashboardState["mode"];


    governanceStatus:
        | "ACTIVE"
        | "PROTECTED"
        | "CONTINUITY";


    emergencyStatus:
        | "NORMAL"
        | "ACTIVE";


    continuityStatus:
        | "SECURED"
        | "UNSECURED";


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderSupremeGovernanceDashboardSurface {


    render(
        state:
            FounderSupremeDashboardState
    ):
        FounderGovernanceDashboardSurface {


        return {

            founderMode:
                state.mode,


            governanceStatus:
                state.status,


            emergencyStatus:
                state.emergencyProtection

                    ? "ACTIVE"

                    : "NORMAL",


            continuityStatus:
                state.mode ===
                "CONTINUITY"

                    ? "SECURED"

                    : "UNSECURED",


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}