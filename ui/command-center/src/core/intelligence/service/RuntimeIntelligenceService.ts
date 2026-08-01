/**
 * Mystic Intelligence Framework (MIF)
 *
 * RuntimeIntelligenceService
 *
 * Intelligence facade service.
 *
 * MCK-022
 */


import type {
    ExecutionTelemetry
} from "../telemetry/ExecutionTelemetry";


import {
    RuntimeIntelligenceReport
} from "../report/RuntimeIntelligenceReport";


import {
    RuntimeHealthEvaluator
} from "../health/RuntimeHealthEvaluator";


import {
    RuntimeIntelligenceDashboardBuilder
} from "../dashboard/RuntimeIntelligenceDashboardModel";


import type {
    RuntimeIntelligenceDashboardModel
} from "../dashboard/RuntimeIntelligenceDashboardModel";







export class RuntimeIntelligenceService {



    private readonly reportBuilder:
        RuntimeIntelligenceReport;



    private readonly healthEvaluator:
        RuntimeHealthEvaluator;



    private readonly dashboardBuilder:
        RuntimeIntelligenceDashboardBuilder;







    constructor(){


        this.reportBuilder =
            new RuntimeIntelligenceReport();



        this.healthEvaluator =
            new RuntimeHealthEvaluator();



        this.dashboardBuilder =
            new RuntimeIntelligenceDashboardBuilder();


    }









    getDashboard(

        telemetry:
            ExecutionTelemetry[]

    ):
    RuntimeIntelligenceDashboardModel {



        const report =
            this.reportBuilder.generate(
                telemetry
            );




        const health =
            this.healthEvaluator.evaluate(
                report
            );




        return this.dashboardBuilder.build(

            report,

            health,

            telemetry.length

        );

    }



}