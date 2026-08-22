import type {
    FounderExperienceRealityRuntimeState
}
from "../runtime/FounderExperienceRealityRuntimeBinding";


import type {
    FounderExperienceRealitySurfaceConsumer
}
from "./FounderExperienceRealitySurfaceConsumer";



export interface FounderExperienceSurfaceRealityBridgeContract {


    bridge(

        reality:
            FounderExperienceRealityRuntimeState,

        surface:
            FounderExperienceRealitySurfaceConsumer

    ): void;


}