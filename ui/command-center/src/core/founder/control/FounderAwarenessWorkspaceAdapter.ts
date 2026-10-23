import type { FounderDashboardState }
from "./FounderAwarenessDashboardState";


export interface FounderWorkspaceAwarenessView {

    title: string;

    status: string;

    lastUpdate: number;
}



export class FounderAwarenessWorkspaceAdapter {



    static adapt(
        state: FounderDashboardState
    ): FounderWorkspaceAwarenessView {


        return {

            title:
                "Founder Awareness",

            status:
                state.status,

            lastUpdate:
                state.timestamp
        };
    }
}
