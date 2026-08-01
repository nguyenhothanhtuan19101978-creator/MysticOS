/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandExecutor
 *
 * Executes Intelligence Commands
 * with Runtime Telemetry.
 *
 * MCK-027.6
 */



import {
    IntelligenceCommandRegistry
}
from "./IntelligenceCommandRegistry";



import type {
    IntelligenceCommandResult
}
from "./IntelligenceCommandResult";



import {
    ExecutionTelemetryStore
}
from "../telemetry/ExecutionTelemetryStore";



import type {
    ExecutionTelemetry
}
from "../telemetry/ExecutionTelemetry";







export class IntelligenceCommandExecutor {




    private readonly registry:
        IntelligenceCommandRegistry;




    private readonly telemetry:
        ExecutionTelemetryStore;








    constructor(

        registry:
            IntelligenceCommandRegistry

    ){


        this.registry =
            registry;



        this.telemetry =
            new ExecutionTelemetryStore();


    }









    async execute(

        commandId:string,

        payload?:
            unknown

    ):
    Promise<IntelligenceCommandResult>{





        const executionId =
            crypto.randomUUID();





        const startedAt =
            new Date()
                .toISOString();





        const command =
            this.registry.resolve(

                commandId

            );







        if(!command){



            const telemetry:
                ExecutionTelemetry = {


                    executionId,


                    stageId:
                        commandId,


                    status:
                        "FAILED",


                    startedAt,


                    completedAt:
                        new Date()
                            .toISOString(),


                    error:
                        `Command not found: ${commandId}`


                };



            this.telemetry.record(

                telemetry

            );





            return {


                success:false,


                data:null,


                diagnostics:[

                    `Command not found: ${commandId}`

                ]


            };


        }









        this.telemetry.record({


            executionId,


            stageId:
                commandId,


            status:
                "STARTED",


            startedAt


        });








        const start =
            Date.now();





        try {



            const result =
                await command.execute(

                    payload

                );





            const completedAt =
                new Date()
                    .toISOString();





            this.telemetry.record({


                executionId,


                stageId:
                    commandId,


                status:
                    "COMPLETED",


                startedAt,


                completedAt,


                durationMs:

                    Date.now()
                    -
                    start


            });






            return result;




        }
        catch(error){



            const completedAt =
                new Date()
                    .toISOString();





            this.telemetry.record({


                executionId,


                stageId:
                    commandId,


                status:
                    "FAILED",


                startedAt,


                completedAt,


                durationMs:

                    Date.now()
                    -
                    start,


                error:

                    error instanceof Error

                        ? error.message

                        : "Unknown command error"


            });






            return {


                success:false,


                data:null,


                diagnostics:[


                    error instanceof Error

                        ? error.message

                        : "Unknown command error"


                ]



            };


        }



    }









    getTelemetry():

    ExecutionTelemetry[] {


        return this.telemetry.list();


    }




}