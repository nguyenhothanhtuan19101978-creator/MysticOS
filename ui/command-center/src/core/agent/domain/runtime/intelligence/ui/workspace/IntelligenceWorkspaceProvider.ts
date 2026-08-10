/**
 * MCK-UI-007.2
 *
 * Intelligence Workspace Provider
 *
 * Responsibility:
 *
 * - Compose intelligence panels
 *   into workspace representation.
 *
 * Boundary:
 * Workspace composes.
 * Intelligence decides.
 */

import type {
    IntelligenceWorkspaceContract
}
from "./IntelligenceWorkspaceContract";


import type {
    UnifiedIntelligencePanelContract
}
from "../presentation/UnifiedIntelligencePanelContract";



export class IntelligenceWorkspaceProvider {


    private readonly panels:
        UnifiedIntelligencePanelContract[];



    constructor(
        panels:
            UnifiedIntelligencePanelContract[]
    ) {

        this.panels = panels;

    }



    provide():

        IntelligenceWorkspaceContract {



        return {


            workspaceId:
                "intelligence-command-center-workspace",


            title:
                "Intelligence Workspace",


            state:
                this.resolveState(),


            panels:
                this.panels.map(
                    panel => ({

                        panelId:
                            panel.panelId,


                        title:
                            panel.title,


                        priority:
                            1

                    })
                ),


            summary:
                "Unified intelligence workspace active.",


            observationCount:
                this.panels.length

        };

    }



    private resolveState():

        "ready" | "observing" | "degraded" {


        const degraded =
            this.panels.some(
                panel =>
                    panel.status === "degraded"
            );


        return degraded
            ? "degraded"
            : "ready";

    }


}