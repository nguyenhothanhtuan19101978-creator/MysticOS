/**
 * MysticOS Runtime Healing Constitution Intelligence Gateway v1.0
 *
 * Role:
 * - Provide read-only constitution intelligence access
 * - Bridge awareness layer to perception systems
 * - No execution authority
 */



import {

    runtimeHealingConstitutionAwarenessLoop

}
from "./RuntimeHealingConstitutionAwarenessLoop";






export interface ConstitutionIntelligenceSnapshot {


    healthScore:number;


    trend:string;


    warningLevel:string;


    warningReason:string;


    historyDepth:number;


    generatedAt:number;


}








export class RuntimeHealingConstitutionIntelligenceGateway {






    snapshot():

    ConstitutionIntelligenceSnapshot {




        const awareness =

            runtimeHealingConstitutionAwarenessLoop

                .observe();






        return {


            healthScore:

                awareness.healthScore,


            trend:

                awareness.trend,


            warningLevel:

                awareness.warningLevel,


            warningReason:

                awareness.warningReason,


            historyDepth:

                awareness.historyDepth,


            generatedAt:

                Date.now()


        };



    }






}







export const runtimeHealingConstitutionIntelligenceGateway =

    new RuntimeHealingConstitutionIntelligenceGateway();