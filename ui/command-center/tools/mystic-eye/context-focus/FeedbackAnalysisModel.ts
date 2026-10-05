export interface FeedbackAnalysis {

    feedback: string;

    impact: number;

}


export class FeedbackAnalysisModel {


    analyze(
        feedback: unknown
    ): FeedbackAnalysis {
        void feedback;


        return {

            feedback:
                "environment-feedback",

            impact:
                0.5

        };

    }


}
