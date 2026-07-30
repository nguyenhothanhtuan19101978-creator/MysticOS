export interface FeedbackAnalysis {

    feedback: string;

    impact: number;

}


export class FeedbackAnalysisModel {


    analyze(
        feedback: unknown
    ): FeedbackAnalysis {


        return {

            feedback:
                "environment-feedback",

            impact:
                0.5

        };

    }


}
