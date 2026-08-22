import {
    FounderExperienceRealitySurfaceConsumer
}
from "./FounderExperienceRealitySurfaceConsumer";


import {
    FounderExperienceSurfaceRealityBridge
}
from "./FounderExperienceSurfaceRealityBridge";


import type {
    FounderExperienceRealityRuntimeState
}
from "../runtime/FounderExperienceRealityRuntimeBinding";


import type {
    FounderExperienceSurfaceActivationContract
}
from "./FounderExperienceSurfaceActivationContract";



export class FounderExperienceSurfaceActivation
implements FounderExperienceSurfaceActivationContract {



    private readonly consumer =
        new FounderExperienceRealitySurfaceConsumer();



    private readonly bridge =
        new FounderExperienceSurfaceRealityBridge();



    activate(

        reality:
            FounderExperienceRealityRuntimeState

    ): void {


        this.bridge.bridge(

            reality,

            this.consumer

        );


    }



    getSurface():

        FounderExperienceRealitySurfaceConsumer {


        return this.consumer;


    }


}