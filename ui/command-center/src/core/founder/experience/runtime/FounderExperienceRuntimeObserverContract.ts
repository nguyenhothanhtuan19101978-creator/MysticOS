import type {
    FounderExperienceRealityRuntimeState
}
from "./FounderExperienceRealityRuntimeBinding";



export interface FounderExperienceRuntimeObserverContract {


    observe(

        state:
            FounderExperienceRealityRuntimeState

    ): void;


}