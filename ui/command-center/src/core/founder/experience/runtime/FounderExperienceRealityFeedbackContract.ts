export interface FounderExperienceRealityFeedbackContract {


    receive(

        feedback:
            FounderExperienceRealityFeedback

    ): void;


}


export interface FounderExperienceRealityFeedback {


    source:

        string;


    signal:

        string;


    timestamp:

        number;


}