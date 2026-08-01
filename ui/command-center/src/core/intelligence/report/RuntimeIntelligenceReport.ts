/**
 * Mystic Intelligence Framework (MIF)
 *
 * RuntimeIntelligenceReport
 *
 * Aggregates runtime intelligence metrics.
 *
 * MCK-019
 */


import type {
    ExecutionTelemetry
} from "../telemetry/ExecutionTelemetry";





export interface RuntimeReport {



    executionCount:number;


    successCount:number;


    failureCount:number;


    successRate:number;


    averageDurationMs:number;


    slowestStage?:string;



}







export class RuntimeIntelligenceReport {



    generate(
        records:
            ExecutionTelemetry[]
    ):
    RuntimeReport {



        const executions =
            new Set(

                records.map(

                    record =>
                        record.executionId

                )

            );




        const success =
            records.filter(

                record =>

                    record.status
                    ===
                    "COMPLETED"

            ).length;




        const failures =
            records.filter(

                record =>

                    record.status
                    ===
                    "FAILED"

            ).length;





        const durations =
            records

            .filter(

                record =>

                    record.durationMs
                    !== undefined

            )

            .map(

                record =>

                    Number(
                        record.durationMs
                    )

            );




        const totalDuration =
            durations.reduce(

                (
                    sum,
                    value
                ) =>

                    sum + value,

                0

            );




        let slowestStage:
            string | undefined;




        let maxDuration =
            0;




        for(
            const record of records
        ){

            if(

                record.durationMs
                &&
                record.durationMs
                >
                maxDuration

            ){

                maxDuration =
                    record.durationMs;


                slowestStage =
                    record.stageId;

            }

        }





        return {


            executionCount:
                executions.size,


            successCount:
                success,


            failureCount:
                failures,


            successRate:

                records.length > 0

                ?

                success /
                records.length

                :

                0,



            averageDurationMs:

                durations.length > 0

                ?

                totalDuration /
                durations.length

                :

                0,



            slowestStage


        };

    }


}