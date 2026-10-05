export interface KnowledgeFeedback {

    source: string;

    learningValue: number;

}


export class KnowledgeFeedbackLoop {


    collect(
        result: unknown
    ): KnowledgeFeedback {
        void result;


        return {

            source:
                "knowledge-feedback-loop",

            learningValue:
                0.5

        };

    }


}
