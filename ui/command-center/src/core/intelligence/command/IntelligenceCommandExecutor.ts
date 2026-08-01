/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandExecutor
 *
 * Executes Intelligence Commands
 * with shared Runtime Telemetry.
 *
 * MCK-027.9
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
            IntelligenceCommandRegistry,

        telemetry:
            ExecutionTelemetryStore

    ){


        this.registry =
            registry;


        this.telemetry =
            telemetry;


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


            this.telemetry.record({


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


            });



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



            this.telemetry.record({


                executionId,


                stageId:
                    commandId,


                status:
                    "COMPLETED",


                startedAt,


                completedAt:
                    new Date()
                    .toISOString(),


                durationMs:
                    Date.now()
                    -
                    start


            });



            return result;



        }
        catch(error){



            this.telemetry.record({


                executionId,


                stageId:
                    commandId,


                status:
                    "FAILED",


                startedAt,


                completedAt:
                    new Date()
                    .toISOString(),


                durationMs:
                    Date.now()
                    -
                    start,


                error:

                    error instanceof Error

                    ?
                    error.message

                    :
                    "Unknown command error"


            });




            return {


                success:false,


                data:null,


                diagnostics:[


                    error instanceof Error

                    ?
                    error.message

                    :
                    "Unknown command error"


                ]


            };


        }


    }







    getTelemetry():

    ExecutionTelemetry[] {


        return this.telemetry.list();


    }



}