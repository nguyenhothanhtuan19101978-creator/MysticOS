/**
 * MysticOS Runtime Healing Constitution Awareness Loop v1.0
 *
 * Role:
 * - Aggregate constitution intelligence signals
 * - Produce awareness state
 * - No execution authority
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




export interface RuntimeHealingConstitutionAwarenessState {


    healthScore:number;


    trend:string;


    warningLevel:string;


    warningReason:string;


    historyDepth:number;


    timestamp:number;


}








export class RuntimeHealingConstitutionAwarenessLoop {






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


            timestamp:

                Date.now()


        };



    }






}







export const runtimeHealingConstitutionAwarenessLoop =

    new RuntimeHealingConstitutionAwarenessLoop();