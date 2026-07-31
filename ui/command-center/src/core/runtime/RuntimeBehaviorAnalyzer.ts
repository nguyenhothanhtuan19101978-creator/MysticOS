// src/core/runtime/RuntimeBehaviorAnalyzer.ts


import {
    runtimeLearningMemory
} from "./RuntimeLearningMemory";


import type {
    RuntimeMemoryEntry
} from "./RuntimeLearningMemory";







/**
 * Runtime Behavior Level
 */
export type RuntimeBehaviorStatus =

    | "STABLE"

    | "WARNING"

    | "UNSTABLE";







/**
 * Runtime Behavior Report
 */
export interface RuntimeBehaviorReport {


    runtimeId:string;


    totalEvents:number;


    failures:number;


    recoveries:number;


    failureRate:number;


    recoveryRate:number;


    stability:RuntimeBehaviorStatus;


    generatedAt:number;


}







/**
 * Runtime Behavior Analyzer
 *
 * Converts runtime experience
 * into intelligence data.
 */
export class RuntimeBehaviorAnalyzer {




    private readonly memory =
        runtimeLearningMemory;







    /**
     * Analyze all runtimes
     */
    analyze():
    RuntimeBehaviorReport[] {


        const runtimes =
            this.getRuntimeIds();



        return runtimes.map(

            runtimeId =>
                this.analyzeRuntime(
                    runtimeId
                )

        );

    }







    /**
     * Analyze one runtime
     */
    analyzeRuntime(
        runtimeId:string
    ):
    RuntimeBehaviorReport {



        const memories =
            this.memory
                .findByRuntime(
                    runtimeId
                );



        const failures =
            this.filterType(
                memories,
                "FAILURE"
            );



        const recoveries =
            this.filterType(
                memories,
                "RECOVERY"
            );



        const events =
            memories.length;



        const failureRate =
            events === 0
            ?
            0
            :
            failures.length
            /
            events;



        const recoveryRate =
            failures.length === 0
            ?
            100
            :
            (
                recoveries.length
                /
                failures.length
            )
            *
            100;






        return {


            runtimeId,


            totalEvents:
                events,


            failures:
                failures.length,


            recoveries:
                recoveries.length,



            failureRate,



            recoveryRate,



            stability:
                this.calculateStability(
                    failureRate,
                    recoveryRate
                ),



            generatedAt:
                Date.now()


        };


    }







    /**
     * Stability evaluation
     */
    private calculateStability(
        failureRate:number,

        recoveryRate:number

    ):
    RuntimeBehaviorStatus {



        if(
            failureRate < 0.05
            &&
            recoveryRate >= 90
        ){

            return "STABLE";

        }




        if(
            failureRate < 0.20
        ){

            return "WARNING";

        }



        return "UNSTABLE";


    }







    /**
     * Runtime IDs
     */
    private getRuntimeIds():
    string[] {


        const ids =
            new Set<string>();



        for(
            const memory
            of this.memory.all()
        ){


            ids.add(
                memory.runtimeId
            );


        }



        return Array.from(
            ids
        );

    }







    /**
     * Filter memory type
     */
    private filterType(
        memories:
        RuntimeMemoryEntry[],

        type:
        RuntimeMemoryEntry["type"]

    ):


    RuntimeMemoryEntry[] {



        return memories.filter(

            memory =>
            memory.type === type

        );


    }







    /**
     * Analyzer statistics
     */
    stats(){


        const reports =
            this.analyze();



        return {


            runtimes:
                reports.length,


            stable:
                reports.filter(
                    r =>
                    r.stability === "STABLE"
                ).length,


            warning:
                reports.filter(
                    r =>
                    r.stability === "WARNING"
                ).length,


            unstable:
                reports.filter(
                    r =>
                    r.stability === "UNSTABLE"
                ).length


        };


    }


}







export const runtimeBehaviorAnalyzer =
    new RuntimeBehaviorAnalyzer();
