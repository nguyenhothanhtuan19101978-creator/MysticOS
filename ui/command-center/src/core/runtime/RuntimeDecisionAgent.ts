// src/core/runtime/RuntimeDecisionAgent.ts


import {
    runtimeBehaviorAnalyzer
} from "./RuntimeBehaviorAnalyzer";


import type {
    RuntimeBehaviorReport
} from "./RuntimeBehaviorAnalyzer";


import {
    runtimeOptimizationEngine
} from "./RuntimeOptimizationEngine";


import type {
    RuntimeOptimizationRecommendation
} from "./RuntimeOptimizationEngine";







/**
 * Runtime Decision Action
 */
export type RuntimeDecisionAction =

    | "MAINTAIN"

    | "OPTIMIZE"

    | "MONITOR"

    | "RECOVER"

    | "ESCALATE";







/**
 * Runtime Decision
 */
export interface RuntimeDecision {


    id:string;


    runtimeId:string;


    action:
        RuntimeDecisionAction;


    confidence:number;


    reason:string;


    timestamp:number;


}







/**
 * Runtime Decision Agent
 *
 * Autonomous reasoning layer
 * for runtime operations.
 */
export class RuntimeDecisionAgent {



    private history:
        RuntimeDecision[] =
        [];



    private readonly analyzer =
        runtimeBehaviorAnalyzer;



    private readonly optimizer =
        runtimeOptimizationEngine;







    /**
     * Generate decisions
     */
    decide():
    RuntimeDecision[] {



        const behaviors =
            this.analyzer.analyze();



        const recommendations =
            this.optimizer.optimize();



        const decisions =
            behaviors.map(

                behavior =>
                    this.createDecision(
                        behavior,
                        recommendations
                    )

            );



        this.history.push(
            ...decisions
        );



        return decisions;

    }







    /**
     * Create decision
     */
    private createDecision(

        behavior:
        RuntimeBehaviorReport,


        recommendations:
        RuntimeOptimizationRecommendation[]

    ):
    RuntimeDecision {



        const recommendation =
            recommendations.find(

                item =>
                item.runtimeId
                ===
                behavior.runtimeId

            );



        return {


            id:
                crypto.randomUUID(),



            runtimeId:
                behavior.runtimeId,



            action:
                this.selectAction(
                    behavior,
                    recommendation
                ),



            confidence:
                recommendation
                ?
                recommendation.confidence
                :
                0.5,



            reason:
                recommendation
                ?
                recommendation.reason
                :
                "Decision generated from runtime intelligence.",



            timestamp:
                Date.now()


        };


    }







    /**
     * Action selection model
     */
    private selectAction(

        behavior:
        RuntimeBehaviorReport,


        recommendation?:
        RuntimeOptimizationRecommendation

    ):
    RuntimeDecisionAction {



        if(
            behavior.stability
            ===
            "UNSTABLE"
        ){

            return "RECOVER";

        }



        if(
            recommendation
            ?.action
            ===
            "IMPROVE_STABILITY"
        ){

            return "OPTIMIZE";

        }



        if(
            recommendation
            ?.action
            ===
            "MAINTAIN"
        ){

            return "MAINTAIN";

        }



        if(
            behavior.totalEvents
            > 0
        ){

            return "MONITOR";

        }



        return "ESCALATE";


    }







    /**
     * Decision history
     */
    getHistory():
    RuntimeDecision[] {


        return [
            ...this.history
        ];

    }







    /**
     * Latest decision
     */
    latest():
    RuntimeDecision | undefined {


        return this.history.at(
            -1
        );

    }







    /**
     * Statistics
     */
    stats(){


        return {


            total:
                this.history.length,


            recover:
                this.count(
                    "RECOVER"
                ),


            optimize:
                this.count(
                    "OPTIMIZE"
                ),


            maintain:
                this.count(
                    "MAINTAIN"
                ),


            monitor:
                this.count(
                    "MONITOR"
                ),


            escalate:
                this.count(
                    "ESCALATE"
                )


        };


    }







    private count(
        action:
        RuntimeDecisionAction
    ):
    number {


        return this.history.filter(

            decision =>
            decision.action
            ===
            action

        ).length;

    }


}







export const runtimeDecisionAgent =
    new RuntimeDecisionAgent();
