import type {
    FounderExperienceRealityContinuityContract
} from "./FounderExperienceRealityContinuityContract";


import type {
    FounderExperienceState
} from "../integration/FounderExperienceState";


import type {
    FounderRealityProjection
} from "../projection/FounderExperienceRealityProjection";



export class FounderExperienceRealityContinuityRuntime {


    maintain(

        state:

            FounderExperienceState,


        projection:

            FounderRealityProjection

    ):

        FounderExperienceRealityContinuityContract {


        return {


            state,


            projection,


            synchronized:

                true,


            timestamp:

                Date.now()

        };


    }


}