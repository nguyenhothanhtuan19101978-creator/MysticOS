import type {
    FounderExperienceRealityRuntimeState
}
from "../runtime/FounderExperienceRealityRuntimeBinding";


import {
    FounderExperienceRealitySurfaceConsumer
}
from "./FounderExperienceRealitySurfaceConsumer";


import type {
    FounderExperienceSurfaceRealityBridgeContract
}
from "./FounderExperienceSurfaceRealityBridgeContract";



export class FounderExperienceSurfaceRealityBridge
implements FounderExperienceSurfaceRealityBridgeContract {



    bridge(

        reality:
            FounderExperienceRealityRuntimeState,

        surface:
            FounderExperienceRealitySurfaceConsumer

    ): void {


        surface.consume(

            reality

        );


    }

}