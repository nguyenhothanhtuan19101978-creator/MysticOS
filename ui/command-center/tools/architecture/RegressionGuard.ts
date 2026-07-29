/**
 * MysticOS Architecture Governance
 *
 * RegressionGuard
 *
 * Detects architecture drift
 * against approved baseline.
 */


import {
    ArchitectureBaselineManager
} from "./ArchitectureBaseline";




export interface RegressionResult {


    status:
        "PASS"
        |
        "BLOCK";



    reasons:string[];


}




export interface RegressionMetrics {


    filesScanned:number;


    cycles:number;


    layerViolations:number;


}






export class RegressionGuard {



    private baselineManager:
    ArchitectureBaselineManager;





    constructor(){

        this.baselineManager =
            new ArchitectureBaselineManager();

    }








    evaluate(
        metrics:RegressionMetrics
    ):
    RegressionResult {



        const comparison =
            this.baselineManager.compare(
                metrics
            );





        const reasons:string[] =
            [];





        if(
            comparison.status === "NO_BASELINE"
        ){

            return {


                status:
                    "PASS",


                reasons:
                [
                    "No baseline exists. Initial architecture accepted."
                ]

            };

        }







        if(
            comparison.status === "CHANGED"
        ){

            reasons.push(
                ...comparison.differences
            );

        }








        if(
            metrics.cycles > 0
        ){

            reasons.push(
                "Circular dependency detected"
            );

        }







        if(
            metrics.layerViolations > 0
        ){

            reasons.push(
                "Layer violation detected"
            );

        }







        return {


            status:
                reasons.length === 0
                ?
                "PASS"
                :
                "BLOCK",



            reasons

        };


    }



}
