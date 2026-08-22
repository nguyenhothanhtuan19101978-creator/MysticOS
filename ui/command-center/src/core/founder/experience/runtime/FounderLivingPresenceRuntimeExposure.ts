import type {
    FounderExperienceRealityRuntimeState
}
from "./FounderExperienceRealityRuntimeBinding";


import type {
    FounderLivingPresenceRuntimeContract
}
from "./FounderLivingPresenceRuntimeContract";



export class FounderLivingPresenceRuntimeExposure
implements FounderLivingPresenceRuntimeContract {



    private current:
        FounderExperienceRealityRuntimeState | null = null;



    expose(

        state:
            FounderExperienceRealityRuntimeState

    ): void {


        this.current = state;


    }



    read():

        FounderExperienceRealityRuntimeState | null {


        return this.current;

    }


}