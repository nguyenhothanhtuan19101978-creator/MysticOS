import type { SpatialCommandState } from "../command/SpatialCommandState";
import type { SpatialDashboardView } from "./SpatialDashboardView";


export class SpatialIntelligenceDashboardAdapter {


    adapt(
        state: SpatialCommandState
    ): SpatialDashboardView {


        return {

            module:
                "MCK-SPACE-002.1",


            status:
                state.status,


            health:
                state.approved
                    ? "GREEN"
                    : "REVIEW",


            confidence:
                state.confidence,


            timestamp:
                Date.now()

        };

    }

}