import type {
    FounderExperienceRealityRuntimeState
}
from "./FounderExperienceRealityRuntimeBinding";


import type {
    FounderExperienceRuntimeObserverContract
}
from "./FounderExperienceRuntimeObserverContract";



export class FounderExperienceRuntimeObserver
implements FounderExperienceRuntimeObserverContract {



    private lastObserved:
        FounderExperienceRealityRuntimeState | null = null;



    observe(

        state:
            FounderExperienceRealityRuntimeState

    ): void {


        this.lastObserved = state;


    }



    getLastObserved():

        FounderExperienceRealityRuntimeState | null {


        return this.lastObserved;

    }


}