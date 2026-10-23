import type { AwarenessControlState }
from "./FounderAwarenessControlPlane";


export interface FounderDashboardState {

    status:
        | "READY"
        | "ACTIVE"
        | "DEGRADED";

    awareness:
        AwarenessControlState;

    timestamp: number;
}



export class FounderAwarenessDashboardState {



    static create(
        state: AwarenessControlState
    ): FounderDashboardState {


        return {

            status:
                state.active
                    ? "ACTIVE"
                    : "DEGRADED",

            awareness:
                state,

            timestamp:
                Date.now()
        };
    }
}
