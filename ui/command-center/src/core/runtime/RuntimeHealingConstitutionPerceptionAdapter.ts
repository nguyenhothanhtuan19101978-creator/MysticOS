/**
 * MysticOS Runtime Healing Constitution Perception Adapter v1.0
 *
 * Role:
 * - Convert constitution intelligence into perception signal
 * - Feed Mystic Eye observation layer
 * - No authority
 * - No mutation
 */



import {

    runtimeHealingConstitutionIntelligenceGateway

}
from "./RuntimeHealingConstitutionIntelligenceGateway";







export interface ConstitutionPerceptionSignal {


    source:string;


    healthScore:number;


    awareness:string;


    warningLevel:string;


    observedAt:number;


}








export class RuntimeHealingConstitutionPerceptionAdapter {






    observe():

    ConstitutionPerceptionSignal {




        const snapshot =

            runtimeHealingConstitutionIntelligenceGateway

                .snapshot();







        let awareness =

            "STABLE";






        if(

            snapshot.warningLevel === "WARNING"

        ){

            awareness =

                "ATTENTION_REQUIRED";

        }






        if(

            snapshot.warningLevel === "CRITICAL"

        ){

            awareness =

                "CRITICAL_STATE";

        }







        return {


            source:

                "CONSTITUTION_RUNTIME",


            healthScore:

                snapshot.healthScore,


            awareness,


            warningLevel:

                snapshot.warningLevel,


            observedAt:

                Date.now()


        };



    }






}







export const runtimeHealingConstitutionPerceptionAdapter =

    new RuntimeHealingConstitutionPerceptionAdapter();