export interface ImprovementEvaluation {

    improvement: string;

    score: number;

}


export class SelfImprovementEvaluator {


    evaluate(
        feedback: unknown
    ): ImprovementEvaluation {


        return {

            improvement:
                "self-improvement-proposal",

            score:
                0.5

        };

    }


}
