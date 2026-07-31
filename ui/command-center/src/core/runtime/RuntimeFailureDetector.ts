// src/core/runtime/RuntimeFailureDetector.ts


import type {
    RuntimeHealthReport
} from "./RuntimeHealthMonitor";





/**
 * Failure severity level
 */
export type RuntimeFailureSeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";







/**
 * Runtime failure type
 */
export type RuntimeFailureType =
    | "ERROR_STATE"
    | "UNHEALTHY"
    | "STOPPED"
    | "TIMEOUT";







/**
 * Runtime Failure Report
 */
export interface RuntimeFailureReport {


    id: string;


    name: string;


    type: RuntimeFailureType;


    severity: RuntimeFailureSeverity;


    message: string;


    detectedAt: number;


}







/**
 * Runtime Failure Detector
 *
 * Observes runtime health reports
 * and identifies failures.
 */
export class RuntimeFailureDetector {




    private failures:
        RuntimeFailureReport[] =
        [];







    /**
     * Analyze one health report
     */
    detect(
        report: RuntimeHealthReport
    ):
    RuntimeFailureReport | undefined {



        let failure:
            RuntimeFailureReport | undefined;



        if(
            report.status === "ERROR"
        ){


            failure = {

                id:
                    report.id,


                name:
                    report.name,


                type:
                    "ERROR_STATE",


                severity:
                    "CRITICAL",


                message:
                    "Runtime entered ERROR state.",


                detectedAt:
                    Date.now()

            };


        }
        else if(
            !report.healthy
        ){


            failure = {


                id:
                    report.id,


                name:
                    report.name,


                type:
                    "UNHEALTHY",


                severity:
                    "HIGH",


                message:
                    "Runtime health degraded.",


                detectedAt:
                    Date.now()


            };


        }
        else if(
            report.state === "STOPPED"
            &&
            report.enabled
        ){


            failure = {


                id:
                    report.id,


                name:
                    report.name,


                type:
                    "STOPPED",


                severity:
                    "MEDIUM",


                message:
                    "Enabled runtime is stopped.",


                detectedAt:
                    Date.now()


            };


        }



        if(failure){


            this.failures.push(
                failure
            );


        }



        return failure;

    }







    /**
     * Analyze all reports
     */
    detectAll(
        reports:
        RuntimeHealthReport[]
    ):
    RuntimeFailureReport[] {


        const detected:
            RuntimeFailureReport[] =
            [];



        for(
            const report
            of reports
        ){


            const failure =
                this.detect(
                    report
                );



            if(failure){


                detected.push(
                    failure
                );

            }


        }



        return detected;

    }







    /**
     * Failure history
     */
    history():
    RuntimeFailureReport[] {


        return [
            ...this.failures
        ];

    }







    /**
     * Clear failures
     */
    clear():void {


        this.failures =
            [];

    }







    /**
     * Statistics
     */
    stats(){


        return {


            total:
                this.failures.length,



            critical:
                this.failures.filter(
                    f =>
                    f.severity === "CRITICAL"
                ).length,



            high:
                this.failures.filter(
                    f =>
                    f.severity === "HIGH"
                ).length,



            medium:
                this.failures.filter(
                    f =>
                    f.severity === "MEDIUM"
                ).length


        };

    }


}
