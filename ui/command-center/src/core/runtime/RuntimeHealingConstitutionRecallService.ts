/**
 * MysticOS Runtime Healing Constitution Recall Service v1.0
 *
 * Role:
 * - Retrieve constitution experience memory
 * - Provide historical awareness
 * - No mutation
 * - No authority
 */



import {

    runtimeHealingConstitutionMemoryImprint

}
from "./RuntimeHealingConstitutionMemoryImprint";


import type {

    ConstitutionMemoryRecord

}
from "./RuntimeHealingConstitutionMemoryImprint";







export interface ConstitutionRecallResult {


    total:number;


    latest?:ConstitutionMemoryRecord;


    stableCount:number;


    warningCount:number;


}








export class RuntimeHealingConstitutionRecallService {







    recall():

    ConstitutionRecallResult {




        const memories =

            runtimeHealingConstitutionMemoryImprint

                .history();







        let stableCount = 0;


        let warningCount = 0;







        for(

            const memory of memories

        ){



            if(

                memory.content.warningLevel === "NORMAL"

            ){

                stableCount++;

            }

            else {

                warningCount++;

            }

        }







        return {



            total:

                memories.length,



            latest:

                memories.length > 0

                    ?

                memories[memories.length - 1]

                    :

                undefined,



            stableCount,


            warningCount



        };



    }







}







export const runtimeHealingConstitutionRecallService =

    new RuntimeHealingConstitutionRecallService();