/**
 * MysticOS Runtime Healing Constitution Awareness Loop v1.1
 *
 * Role:
 * - Aggregate constitution intelligence signals
 * - Produce awareness state
 * - Integrate predictive constitution awareness
 * - No execution authority
 *
 * Flow:
 *
 * Health History
 *        |
 *        v
 * Trend Analyzer
 *        |
 *        v
 * Early Warning Engine
 *        |
 *        v
 * Predictive Awareness Engine
 *        |
 *        v
 * Awareness State
 *
 */


import {

    runtimeHealingConstitutionHealthHistory

}
from "./RuntimeHealingConstitutionHealthHistory";



import {

    runtimeHealingConstitutionTrendAnalyzer

}
from "./RuntimeHealingConstitutionTrendAnalyzer";



import {

    runtimeHealingConstitutionEarlyWarningEngine

}
from "./RuntimeHealingConstitutionEarlyWarningEngine";



import {

    runtimeHealingConstitutionTimeline

}
from "./RuntimeHealingConstitutionTimeline";



import {

    RuntimeHealingConstitutionPredictiveAwarenessEngine

}
from "./RuntimeHealingConstitutionPredictiveAwarenessEngine";





export interface RuntimeHealingConstitutionAwarenessState {


    healthScore:number;


    trend:string;


    warningLevel:string;


    warningReason:string;


    historyDepth:number;


    predictiveStatus:string;


    predictiveMessage:string;


    predictiveConfidence:number;


    timestamp:number;


}








export class RuntimeHealingConstitutionAwarenessLoop {




    private predictiveEngine =

        new RuntimeHealingConstitutionPredictiveAwarenessEngine();






    observe():

    RuntimeHealingConstitutionAwarenessState {





        const latest =

            runtimeHealingConstitutionHealthHistory

                .latest();






        const trend =

            runtimeHealingConstitutionTrendAnalyzer

                .analyze(

                    runtimeHealingConstitutionTimeline

                        .snapshot()

                );







        const warning =

            runtimeHealingConstitutionEarlyWarningEngine

                .analyze();








        const forecast =

            this.predictiveEngine.predict({

                constitutionHealth:

                    latest?.score ?? 0,


                governanceRisk:

                    this.mapWarningRisk(

                        warning.level

                    ),


                healingPressure:

                    0,


                activeViolations:

                    0,


                observations:[

                    warning.reason,

                    trend.trend

                ]

            });







        return {


            healthScore:

                latest?.score ?? 0,



            trend:

                trend.trend,



            warningLevel:

                warning.level,



            warningReason:

                warning.reason,



            historyDepth:

                runtimeHealingConstitutionHealthHistory

                    .getAll()

                    .length,



            predictiveStatus:

                forecast.status,



            predictiveMessage:

                forecast.message,



            predictiveConfidence:

                forecast.confidence,



            timestamp:

                Date.now()


        };


    }








    private mapWarningRisk(

        level:string

    ):number {


        switch(level) {


            case "CRITICAL":

                return 90;



            case "WARNING":

                return 60;



            case "HIGH":

                return 50;



            case "MEDIUM":

                return 30;



            default:

                return 10;


        }


    }





}









export const runtimeHealingConstitutionAwarenessLoop =

    new RuntimeHealingConstitutionAwarenessLoop();