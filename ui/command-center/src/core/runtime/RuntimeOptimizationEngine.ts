// src/core/runtime/RuntimeOptimizationEngine.ts


import {
    runtimeBehaviorAnalyzer
} from "./RuntimeBehaviorAnalyzer";


import type {
    RuntimeBehaviorReport
} from "./RuntimeBehaviorAnalyzer";







/**
 * Optimization Action
 */
export type RuntimeOptimizationAction =

    | "MAINTAIN"

    | "INCREASE_MONITORING"

    | "IMPROVE_STABILITY"

    | "RECOVERY_FOCUS"

    | "ESCALATE";







/**
 * Optimization Recommendation
 */
export interface RuntimeOptimizationRecommendation {


    runtimeId:string;


    action:
    RuntimeOptimizationAction;


    reason:string;


    confidence:number;


    createdAt:number;


}







/**
 * Runtime Optimization Engine
 *
 * Converts behavior intelligence
 * into optimization decisions.
 */
export class RuntimeOptimizationEngine {



    private history:
    RuntimeOptimizationRecommendation[] =
        [];







    private readonly analyzer =
        runtimeBehaviorAnalyzer;







    /**
     * Optimize all runtimes
     */
    optimize():
    RuntimeOptimizationRecommendation[] {


        const reports =
            this.analyzer.analyze();



        return reports.map(

            report =>
                this.optimizeRuntime(
                    report
                )

        );

    }







    /**
     * Optimize one runtime
     */
    optimizeRuntime(
        report:
        RuntimeBehaviorReport
    ):
    RuntimeOptimizationRecommendation {



        const recommendation =
            this.createRecommendation(
                report
            );



        this.history.push(
            recommendation
        );



        return recommendation;

    }







    /**
     * Decision engine
     */
    private createRecommendation(
        report:
        RuntimeBehaviorReport
    ):
    RuntimeOptimizationRecommendation {



        let action:
        RuntimeOptimizationAction;



        let reason:string;



        let confidence:number;






        switch(
            report.stability
        ){


            case "STABLE":


                action =
                    "MAINTAIN";


                reason =
                    "Runtime behavior is stable.";


                confidence =
                    0.90;


                break;





            case "WARNING":


                action =
                    "IMPROVE_STABILITY";


                reason =
                    "Runtime shows instability patterns.";


                confidence =
                    0.75;


                break;





            case "UNSTABLE":


                action =
                    "RECOVERY_FOCUS";


                reason =
                    "Runtime requires recovery optimization.";


                confidence =
                    0.95;


                break;



            default:


                action =
                    "ESCALATE";


                reason =
                    "Unknown runtime condition.";


                confidence =
                    0.50;


        }






        return {


            runtimeId:
                report.runtimeId,


            action,


            reason,


            confidence,



            createdAt:
                Date.now()


        };


    }







    /**
     * Optimization history
     */
    getHistory():
    RuntimeOptimizationRecommendation[] {


        return [
            ...this.history
        ];

    }







    /**
     * Statistics
     */
    stats(){


        return {


            total:
                this.history.length,



            maintain:
                this.count(
                    "MAINTAIN"
                ),



            monitoring:
                this.count(
                    "INCREASE_MONITORING"
                ),



            improve:
                this.count(
                    "IMPROVE_STABILITY"
                ),



            recovery:
                this.count(
                    "RECOVERY_FOCUS"
                ),



            escalate:
                this.count(
                    "ESCALATE"
                )


        };


    }







    private count(
        action:
        RuntimeOptimizationAction
    ):


    number {


        return this.history.filter(

            item =>
            item.action === action

        ).length;


    }


}







export const runtimeOptimizationEngine =
    new RuntimeOptimizationEngine();
