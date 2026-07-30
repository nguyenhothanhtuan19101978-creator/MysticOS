export interface FeedbackSignal {

    source: string;

    value: number;

}


export class FeedbackLearningEngine {


    learn(
        feedback: unknown
    ): FeedbackSignal {


        return {

            source:
                "strategy-feedback",

            value:
                0.5

        };

    }


}
