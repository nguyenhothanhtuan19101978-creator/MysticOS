import type {
    FounderExperienceRealityRuntimeState
}
from "../runtime/FounderExperienceRealityRuntimeBinding";


import type {
    FounderExperienceRealitySurfaceContract
}
from "./FounderExperienceRealitySurfaceContract";



export class FounderExperienceRealitySurfaceConsumer
implements FounderExperienceRealitySurfaceContract {



    private current:
        FounderExperienceRealityRuntimeState | null = null;



    consume(

        reality:
            FounderExperienceRealityRuntimeState

    ): void {


        this.current = reality;


    }



    getCurrent():

        FounderExperienceRealityRuntimeState | null {


        return this.current;

    }


}