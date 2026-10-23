import type {
    FounderCommandFeedbackState
} from "../runtime/FounderExperienceFeedbackRuntimeAdapter";


import type {
    FounderExperienceState
} from "./FounderExperienceState";



export class FounderExperienceStateSynchronizer {


    synchronize(

        state:
            FounderExperienceState,

        feedback:
            FounderCommandFeedbackState

    ): FounderExperienceState {


        return {

            ...state,


            commandReady:
                feedback.available,


            timestamp:
                feedback.timestamp

        };

    }

}