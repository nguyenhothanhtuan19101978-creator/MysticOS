/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligencePipeline
 *
 * Executes Intelligence Stages sequentially.
 *
 * MCK-006
 */


import type {
    IntelligenceContext
} from "../contracts/IntelligenceContext";


import type {
    IntelligenceStage
} from "../contracts/IntelligenceStage";


import type {
    StageResult
} from "../contracts/StageResult";





export class IntelligencePipeline {


    private readonly stages:
        IntelligenceStage[];



    constructor(
        stages: IntelligenceStage[]
    ){

        this.stages =
            stages;

    }





    async execute(
        context: IntelligenceContext
    ):
    Promise<StageResult[]> {


        const results:
            StageResult[] =
            [];



        for(
            const stage of this.stages
        ){


            const start =
                Date.now();



            const result =
                await stage.execute(
                    context
                );



            const duration =
                Date.now()
                -
                start;



            results.push({

                ...result,

                durationMs:
                    duration

            });


        }



        return results;

    }



}