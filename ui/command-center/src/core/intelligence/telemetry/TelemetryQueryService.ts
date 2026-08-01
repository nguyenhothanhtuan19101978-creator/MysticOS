/**
 * Mystic Intelligence Framework (MIF)
 *
 * TelemetryQueryService
 *
 * Provides runtime telemetry queries.
 *
 * MCK-018
 */


import type {
    ExecutionTelemetry
} from "./ExecutionTelemetry";





export class TelemetryQueryService {



    private readonly records:
        ExecutionTelemetry[];





    constructor(
        records:
            ExecutionTelemetry[]
    ){

        this.records =
            records;

    }







    getExecution(
        executionId:
            string
    ):
    ExecutionTelemetry[] {


        return this.records.filter(

            record =>

                record.executionId
                ===
                executionId

        );


    }









    getStageHistory(
        stageId:
            string
    ):
    ExecutionTelemetry[] {


        return this.records.filter(

            record =>

                record.stageId
                ===
                stageId

        );


    }









    getFailures():
    ExecutionTelemetry[] {


        return this.records.filter(

            record =>

                record.status
                ===
                "FAILED"

        );


    }









    getPerformanceMetrics(){


        const durations =
            this.records

            .filter(

                record =>

                    record.durationMs
                    !== undefined

            )

            .map(

    record =>

        record.durationMs as number

);




        const total =
            durations.reduce(

                (
                    sum,
                    value
                ) =>

                    sum + value,

                0

            );




        return {


            count:
                durations.length,


            totalDurationMs:
                total,



            averageDurationMs:

                durations.length > 0

                ?

                total /
                durations.length

                :

                0


        };


    }



}