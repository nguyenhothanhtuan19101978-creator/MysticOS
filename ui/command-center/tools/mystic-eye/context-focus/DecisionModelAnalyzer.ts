export interface DecisionModel {

    option: string;

    score: number;

}


export class DecisionModelAnalyzer {


    analyze(
        context: unknown
    ): DecisionModel {
        void context;


        return {

            option:
                "optimized-decision-option",

            score:
                0.5

        };

    }


}
