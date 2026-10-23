import type {
RealityIntelligenceSurfaceState
}
from "./RealityIntelligenceSurfaceState";


import {
RealityEnvironmentIntelligenceAdapter
}
from "../../../agent/domain/runtime/intelligence/spatial/RealityEnvironmentIntelligenceAdapter";



export class RealityIntelligenceSurfaceAdapter {


    private intelligence =
        new RealityEnvironmentIntelligenceAdapter();



    getState():
    RealityIntelligenceSurfaceState {


        const context =
            this.intelligence.getContext();



        return {


            realityId:
                context.realityId,


            awarenessLevel:
                context.awarenessLevel,


            environmentStatus:
                context.environmentStatus,


            governanceState:
                "REVIEW",


            evidenceAvailable:
                true


        };


    }


}
