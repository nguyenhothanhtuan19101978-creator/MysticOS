export interface StrategicOption {

    option: string;

    score: number;

}


export class StrategicOptionEvaluator {


    evaluate(
        analysis: unknown
    ): StrategicOption {
        void analysis;



        return {

            option:
                "strategic-option-analysis",

            score:
                0.5

        };

    }


}
