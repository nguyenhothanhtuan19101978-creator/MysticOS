export interface FeedbackSignal {

    source: string;

    value: number;

}


export class FeedbackLearningEngine {


    learn(
        feedback: unknown
    ): FeedbackSignal {
        void feedback;


        return {

            source:
                "strategy-feedback",

            value:
                0.5

        };

    }


}
