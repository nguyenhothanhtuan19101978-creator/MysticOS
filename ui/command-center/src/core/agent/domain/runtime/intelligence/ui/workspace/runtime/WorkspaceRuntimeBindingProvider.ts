/**
 * MCK-UI-008.2
 *
 * Workspace Runtime Binding Provider
 *
 * Responsibility:
 *
 * - Convert runtime snapshot
 *   into workspace binding model.
 *
 * Boundary:
 * Runtime observes.
 * Workspace represents.
 */

import type {
    WorkspaceRuntimeBindingContract
}
from "./WorkspaceRuntimeBindingContract";



export interface WorkspaceRuntimeSnapshot {


    runtimeId:
        string;



    health:
        "healthy"
        | "degraded"
        | "critical";



    observation:
        "active"
        | "observing"
        | "unavailable";



    confidence:
        number;



    evidenceCount:
        number;



    governance:
        string;

}



export class WorkspaceRuntimeBindingProvider {


    private readonly snapshot:
        WorkspaceRuntimeSnapshot;



    constructor(
        snapshot:
            WorkspaceRuntimeSnapshot
    ) {

        this.snapshot = snapshot;

    }



    provide():

        WorkspaceRuntimeBindingContract {



        return {


            runtimeId:
                this.snapshot.runtimeId,



            runtimeHealth:
                this.snapshot.health,



            observationState:
                this.snapshot.observation,



            confidence:
                this.snapshot.confidence,



            evidenceCount:
                this.snapshot.evidenceCount,



            governanceState:
                this.snapshot.governance

        };

    }


}