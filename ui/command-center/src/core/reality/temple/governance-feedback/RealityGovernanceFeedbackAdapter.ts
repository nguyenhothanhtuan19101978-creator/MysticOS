import type {
    RealityAutonomousResponseState
} from "../response/RealityAutonomousResponseState";


import type {
    RealityGovernanceFeedbackContract
} from "./RealityGovernanceFeedbackContract";


export class RealityGovernanceFeedbackAdapter {


    adapt(
        state:RealityAutonomousResponseState
    ):RealityGovernanceFeedbackContract {


        const allowed =
            state.response.responseAllowed;


        return {

            responseStatus:
                allowed
                    ? "executed"
                    : "blocked",


            governanceDecision:
                state.response.governanceStatus,


            learningSignal:
                allowed
                    ? "positive"
                    : "restricted",


            evolutionImpact:
                allowed
                    ? state.response.responseIntensity
                    : 0

        };

    }

}
