import {
    FounderExperienceStateSynchronizer
} from "./FounderExperienceStateSynchronizer";


import type {
    FounderCommandFeedbackState
} from "../runtime/FounderExperienceFeedbackRuntimeAdapter";


import type {
    FounderExperienceState
} from "./FounderExperienceState";



export class FounderExperienceFeedbackActivation {


    private readonly synchronizer =
        new FounderExperienceStateSynchronizer();



    activate(

        state:
            FounderExperienceState,

        feedback:
            FounderCommandFeedbackState

    ): FounderExperienceState {


        return this.synchronizer.synchronize(

            state,

            feedback

        );

    }

}