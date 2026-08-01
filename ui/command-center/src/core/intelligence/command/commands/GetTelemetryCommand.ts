/**
 * Mystic Intelligence Framework (MIF)
 *
 * GetTelemetryCommand
 *
 * Returns execution telemetry snapshot.
 *
 * MCK-027.7
 */


import type {
    IntelligenceCommand
}
from "../IntelligenceCommand";


import type {
    IntelligenceCommandResult
}
from "../IntelligenceCommandResult";


import type {
    ExecutionTelemetry
}
from "../../telemetry/ExecutionTelemetry";







export class GetTelemetryCommand
implements IntelligenceCommand {



    public readonly id =
        "runtime.telemetry";



    public readonly description =
        "Returns current execution telemetry";





    private readonly telemetryProvider:
        () => ExecutionTelemetry[];







    constructor(

        telemetryProvider:
            () => ExecutionTelemetry[]

    ){


        this.telemetryProvider =
            telemetryProvider;


    }








    async execute():

    Promise<IntelligenceCommandResult>{



        const telemetry =
            this.telemetryProvider();





        return {


            success:true,


            data:{


                executions:
                    telemetry.length,



                lastExecution:

                    telemetry.length > 0

                        ? telemetry[
                            telemetry.length - 1
                        ]

                        : null



            },



            diagnostics:[

                "Telemetry snapshot generated"

            ]



        };


    }



}