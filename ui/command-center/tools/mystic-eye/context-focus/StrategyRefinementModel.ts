export interface StrategyRefinement {

    version: string;

    improvement: number;

}


export class StrategyRefinementModel {


    refine(
        learning: unknown
    ): StrategyRefinement {


        return {

            version:
                "adaptive-strategy-v1",

            improvement:
                0.5

        };

    }


}
