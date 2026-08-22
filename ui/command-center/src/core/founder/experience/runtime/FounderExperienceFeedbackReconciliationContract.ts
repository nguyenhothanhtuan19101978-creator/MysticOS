import type {
    FounderExperienceRealityFeedback
}
from "./FounderExperienceRealityFeedbackContract";



export interface FounderExperienceFeedbackReconciliationContract {


    reconcile(

        feedback:
            FounderExperienceRealityFeedback

    ): FounderExperienceFeedbackResolution;


}



export interface FounderExperienceFeedbackResolution {


    accepted:

        boolean;



    category:

        string;



    timestamp:

        number;


}