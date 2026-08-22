import type {
    FounderExperienceRealityFeedback,
    FounderExperienceRealityFeedbackContract
}
from "./FounderExperienceRealityFeedbackContract";



export class FounderExperienceRealityFeedbackRuntime
implements FounderExperienceRealityFeedbackContract {



    private latest:

        FounderExperienceRealityFeedback | null = null;



    receive(

        feedback:
            FounderExperienceRealityFeedback

    ): void {


        this.latest = feedback;


    }



    read():

        FounderExperienceRealityFeedback | null {


        return this.latest;


    }


}