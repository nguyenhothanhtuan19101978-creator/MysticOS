/**
 * Mystic Intelligence Framework (MIF)
 *
 * CommandExecutionMonitor
 *
 * Observes command execution telemetry
 * and produces intelligence metrics.
 *
 * MCK-027.8
 */



import type {
    ExecutionTelemetry
}
from "../telemetry/ExecutionTelemetry";


import type {
    IntelligenceMetrics
}
from "./IntelligenceMetrics";








export class CommandExecutionMonitor {





    private readonly telemetry:
        () => ExecutionTelemetry[];








    constructor(

        telemetryProvider:
            () => ExecutionTelemetry[]

    ){

        this.telemetry =
            telemetryProvider;

    }









    collect():

    IntelligenceMetrics {



        const records =
            this.telemetry();





        const totalExecutions =
            records.length;





        const successfulExecutions =

            records.filter(

                record =>
                    record.status === "COMPLETED"

            ).length;





        const failedExecutions =

            records.filter(

                record =>
                    record.status === "FAILED"

            ).length;








        const durations =

            records

                .filter(

                    record =>
                        typeof record.durationMs === "number"

                )

                .map(

                    record =>
                        record.durationMs as number

                );








        const averageDurationMs =

            durations.length === 0

                ? 0

                :

                durations.reduce(

                    (sum,value) =>
                        sum + value,

                    0

                )

                /

                durations.length;








        return {



            totalExecutions,



            successfulExecutions,



            failedExecutions,



            successRate:

                totalExecutions === 0

                    ? 0

                    :

                    successfulExecutions
                    /
                    totalExecutions,





            failureRate:

                totalExecutions === 0

                    ? 0

                    :

                    failedExecutions
                    /
                    totalExecutions,





            averageDurationMs,





            lastExecutionAt:

                records.length > 0

                    ? records[
                        records.length - 1
                    ]
                    .completedAt

                    :

                    undefined



        };


    }






}