import type {
    FounderExperienceRealityFeedback
}
from "./FounderExperienceRealityFeedbackContract";


import type {
    FounderExperienceFeedbackReconciliationContract,
    FounderExperienceFeedbackResolution
}
from "./FounderExperienceFeedbackReconciliationContract";



export class FounderExperienceFeedbackReconciliationRuntime
implements FounderExperienceFeedbackReconciliationContract {



    reconcile(

        feedback:
            FounderExperienceRealityFeedback

    ): FounderExperienceFeedbackResolution {


        return {


            accepted:

                true,


            category:

                feedback.signal,


            timestamp:

                Date.now()


        };


    }


}