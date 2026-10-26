/**
 * MysticOS Runtime Healing Constitution Recall Service v1.2
 *
 * Role:
 * - Recall constitution memory history
 * - Provide explainability context
 * - Preserve legacy recall contract
 *
 * Boundary:
 * - Read only
 * - No execution authority
 */


import {

    runtimeHealingConstitutionMemoryConsolidator

}
from "./RuntimeHealingConstitutionMemoryConsolidator";





export interface ConstitutionRecallResult {

    latest: ReturnType<typeof runtimeHealingConstitutionMemoryConsolidator.recall>[number] | undefined;

    history: ReturnType<typeof runtimeHealingConstitutionMemoryConsolidator.recall>;


    total:number;






    stableCount:number;


    warningCount:number;


    readonly:boolean;


}







export class RuntimeHealingConstitutionRecallService {



    recall():

        ConstitutionRecallResult {

runtimeHealingConstitutionMemoryConsolidator
    .syncFromImprint();

        const history =

            runtimeHealingConstitutionMemoryConsolidator

                .recall();





        const stableCount =

            history.filter(

                item =>

                    item.category ===

                    "CONSTITUTION_EXPERIENCE"

            ).length;





        const warningCount =

            history.filter(

                item =>

                    item.category ===

                    "CONSTITUTION_WARNING"

            ).length;







        return {


            total:

                history.length,



            latest:

                history[

                    history.length - 1

                ],



            history,



            stableCount,



            warningCount,



            readonly:

                true



        };


    }


}







export const runtimeHealingConstitutionRecallService =

    new RuntimeHealingConstitutionRecallService();
