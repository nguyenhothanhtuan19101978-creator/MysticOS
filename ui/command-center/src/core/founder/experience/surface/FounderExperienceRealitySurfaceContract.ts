import type {
    FounderExperienceRealityRuntimeState
}
from "../runtime/FounderExperienceRealityRuntimeBinding";



export interface FounderExperienceRealitySurfaceContract {


    consume(

        reality:
            FounderExperienceRealityRuntimeState

    ): void;


}