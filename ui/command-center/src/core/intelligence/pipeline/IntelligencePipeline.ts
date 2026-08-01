/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligencePipeline
 *
 * Executes Intelligence Stages sequentially
 * with execution lifecycle management.
 *
 * MCK-014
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


import {
    ExecutionLifecycleManager
} from "../lifecycle/ExecutionLifecycleManager";





export class IntelligencePipeline {


    private readonly stages:
        IntelligenceStage[];



    private readonly lifecycle:
        ExecutionLifecycleManager;





    constructor(
        stages: IntelligenceStage[]
    ){

        this.stages =
            stages;


        this.lifecycle =
            new ExecutionLifecycleManager();

    }







    async execute(
        context: IntelligenceContext
    ):
    Promise<StageResult[]> {



        const execution =
            this.lifecycle.create({

                pipeline:
                    "IntelligencePipeline"

            });



        this.lifecycle.start(
            execution
        );





        try {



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




            this.lifecycle.complete(
                execution
            );




            return results;



        }
        catch(error){



            this.lifecycle.fail(

                execution,

                error

            );



            throw error;

        }


    }


}