// src/core/runtime/AdaptiveRuntimeIntelligence.ts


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
 * Adaptive Action
 */
export type AdaptiveAction =

    | "MAINTAIN"

    | "OPTIMIZE"

    | "MONITOR"

    | "RECOVER"

    | "LEARN";







/**
 * Adaptive Decision
 */
export interface AdaptiveDecision {


    runtimeId:string;


    action:
        AdaptiveAction;


    confidence:number;


    reason:string;


    cycle:number;


    createdAt:number;


}







/**
 * Evolution Cycle Result
 */
export interface EvolutionCycleResult {


    cycle:number;


    decisions:
        AdaptiveDecision[];


    completedAt:number;


}







/**
 * Adaptive Runtime Intelligence
 *
 * Converts optimization intelligence
 * into runtime adaptation decisions.
 */
export class AdaptiveRuntimeIntelligence {



    private cycle = 0;



    private history:
        AdaptiveDecision[] =
        [];







    private readonly behaviorAnalyzer =
        runtimeBehaviorAnalyzer;



    private readonly optimizer =
        runtimeOptimizationEngine;







    /**
     * Execute evolution cycle
     */
    evolve():
    EvolutionCycleResult {


        this.cycle++;




        const behaviors =
            this.behaviorAnalyzer
                .analyze();



        const optimizations =
            this.optimizer
                .optimize();




        const decisions =
            behaviors.map(

                behavior =>
                    this.createDecision(
                        behavior,
                        optimizations
                    )

            );



        this.history.push(
            ...decisions
        );



        return {


            cycle:
                this.cycle,


            decisions,


            completedAt:
                Date.now()


        };


    }







    /**
     * Create adaptive decision
     */
    private createDecision(

        behavior:
        RuntimeBehaviorReport,


        recommendations:
        RuntimeOptimizationRecommendation[]

    ):
    AdaptiveDecision {



        const recommendation =
            recommendations.find(

                item =>
                item.runtimeId
                ===
                behavior.runtimeId

            );



        const action =
            this.mapAction(
                behavior,
                recommendation
            );



        return {


            runtimeId:
                behavior.runtimeId,


            action,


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
                "Learning from runtime behavior.",



            cycle:
                this.cycle,


            createdAt:
                Date.now()


        };


    }







    /**
     * Adaptive decision mapping
     */
    private mapAction(

        behavior:
        RuntimeBehaviorReport,


        recommendation?:
        RuntimeOptimizationRecommendation

    ):
    AdaptiveAction {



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

            return "LEARN";

        }



        return "MONITOR";

    }







    /**
     * Evolution history
     */
    getHistory():
    AdaptiveDecision[] {


        return [
            ...this.history
        ];

    }







    /**
     * Intelligence status
     */
    status(){


        return {


            learning:
                true,


            adaptive:
                true,


            evolutionCycles:
                this.cycle,


            decisions:
                this.history.length


        };


    }







    /**
     * Reset evolution
     */
    reset():void{


        this.cycle = 0;


        this.history =
            [];

    }


}







export const adaptiveRuntimeIntelligence =
    new AdaptiveRuntimeIntelligence();
