/**
 * MCK-UI-006.2
 *
 * Unified Intelligence Panel Provider
 *
 * Responsibility:
 *
 * - Provide presentation state
 *   from unified intelligence surface.
 *
 * Boundary:
 * Surface observes.
 * Provider presents.
 */

import type {
    UnifiedIntelligenceSurfaceContract
} from "../unified/UnifiedIntelligenceSurfaceContract";

import type {
    UnifiedIntelligencePanelContract
} from "./UnifiedIntelligencePanelContract";



export class UnifiedIntelligencePanelProvider {


    private readonly surface:
        UnifiedIntelligenceSurfaceContract;



    constructor(
        surface:
            UnifiedIntelligenceSurfaceContract
    ) {

        this.surface = surface;

    }



    provide():

        UnifiedIntelligencePanelContract {



        const snapshot =
            this.surface.getUnifiedIntelligenceSnapshot();



        return {


            panelId:
                "unified-intelligence-panel",


            title:
                "Unified Intelligence",


            status:
                snapshot.health === "healthy"
                    ? "active"
                    : "degraded",


            health:
                snapshot.health,


            confidenceLabel:
                `${Math.round(
                    snapshot.confidence * 100
                )}%`,


            summary:
                snapshot.summary,


            observation:
                [
                    snapshot.founder.observation,
                    snapshot.spatial.observation
                ].join(
                    " | "
                ),


            evidenceCount:
                1

        };

    }


}