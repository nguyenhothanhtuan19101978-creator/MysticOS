/**
 * Mystic Intelligence Framework (MIF)
 *
 * RuntimeHealthEvaluator
 *
 * Evaluates runtime health from intelligence reports.
 *
 * MCK-020
 */



import type {
    RuntimeReport
} from "../report/RuntimeIntelligenceReport";







export type RuntimeHealthStatus =

    | "HEALTHY"

    | "DEGRADED"

    | "CRITICAL";









export interface RuntimeHealth {



    status:
        RuntimeHealthStatus;



    reason:
        string;



}









export class RuntimeHealthEvaluator {



    evaluate(
        report:
            RuntimeReport
    ):
    RuntimeHealth {





        if(
            report.executionCount === 0
        ){

            return {


                status:
                    "DEGRADED",


                reason:
                    "No executions recorded"

            };

        }







        if(
            report.failureCount
            >
            0
        ){

            return {


                status:
                    "CRITICAL",


                reason:
                    "Runtime failures detected"

            };

        }







        if(
            report.averageDurationMs
            >
            1000
        ){

            return {


                status:
                    "DEGRADED",


                reason:
                    "Execution latency increased"

            };

        }







        return {


            status:
                "HEALTHY",


            reason:
                "Runtime operating normally"

        };



    }



}