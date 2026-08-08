import type {
    FounderSupremeState
} from "../state/FounderSupremeStateAggregator";


export interface FounderSupremeDashboardState {

    mode:
        FounderSupremeState["mode"];


    status:
        | "ACTIVE"
        | "PROTECTED"
        | "CONTINUITY";


    sovereignty:
        boolean;


    emergencyProtection:
        boolean;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderSupremeStateCommandCenterAdapter {


    map(
        state:
            FounderSupremeState
    ):
        FounderSupremeDashboardState {


        return {

            mode:
                state.mode,


            status:
                state.emergencyProtectionActive

                    ? "PROTECTED"

                    : state.continuityProtected

                        ? "CONTINUITY"

                        : "ACTIVE",


            sovereignty:
                state.sovereigntyActive,


            emergencyProtection:
                state.emergencyProtectionActive,


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}