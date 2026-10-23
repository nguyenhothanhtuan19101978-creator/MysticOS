/**
 * Mystic Intelligence Framework (MIF)
 *
 * RuntimeIntelligenceDashboardModel
 *
 * Presentation model for Command Center.
 *
 * MCK-021
 */



import type {
    RuntimeReport
} from "../report/RuntimeIntelligenceReport";


import type {
    RuntimeHealth
} from "../health/RuntimeHealthEvaluator";







export interface TelemetrySummary {



    totalRecords:number;



    lastUpdated:string;



}









export interface RuntimeIntelligenceDashboardModel {



    report:
        RuntimeReport;



    health:
        RuntimeHealth;



    telemetry:
        TelemetrySummary;



}









export class RuntimeIntelligenceDashboardBuilder {



    build(

        report:
            RuntimeReport,


        health:
            RuntimeHealth,


        telemetryCount:
            number

    ):
    RuntimeIntelligenceDashboardModel {


        return {


            report,


            health,



            telemetry: {


                totalRecords:
                    telemetryCount,


                lastUpdated:
                    new Date()
                    .toISOString()


            }


        };


    }



}