/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligencePipeline
 *
 * Executes Intelligence Stages sequentially
 * with lifecycle and telemetry management.
 *
 * MCK-017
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


import {
    TelemetryCollector
} from "../telemetry/TelemetryCollector";





export class IntelligencePipeline {



    private readonly stages:
        IntelligenceStage[];



    private readonly lifecycle:
        ExecutionLifecycleManager;



    private readonly telemetry:
        TelemetryCollector;






    constructor(
        stages: IntelligenceStage[]
    ){

        this.stages =
            stages;



        this.lifecycle =
            new ExecutionLifecycleManager();



        this.telemetry =
            new TelemetryCollector();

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




        this.telemetry.record({

            executionId:
                execution.executionId,


            stageId:
                "pipeline",


            status:
                "STARTED",


            startedAt:
                execution.startedAt

        });






        try {



            const results:
                StageResult[] =
                [];




            for(
                const stage of this.stages
            ){



                const stageStart =
                    Date.now();




                const result =
                    await stage.execute(
                        context
                    );




                const duration =
                    Date.now()
                    -
                    stageStart;




                results.push({

                    ...result,

                    durationMs:
                        duration

                });




                this.telemetry.record({

                    executionId:
                        execution.executionId,


                    stageId:
                        stage.id,


                    status:
                        "COMPLETED",


                    startedAt:
                        new Date(
                            stageStart
                        )
                        .toISOString(),


                    completedAt:
                        new Date()
                        .toISOString(),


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



            this.telemetry.record({

                executionId:
                    execution.executionId,


                stageId:
                    "pipeline",


                status:
                    "FAILED",


                startedAt:
                    execution.startedAt,


                completedAt:
                    new Date()
                    .toISOString(),


                error:
                    error instanceof Error
                    ?
                    error.message
                    :
                    String(error)

            });



            throw error;

        }



    }



}