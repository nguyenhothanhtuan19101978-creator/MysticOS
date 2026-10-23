/**
 * MysticOS Runtime Healing Constitution Memory Consolidator v1.1
 *
 * Role:
 * - Consolidate constitution intelligence history
 * - Merge Memory Imprint signals
 * - Preserve explainability memory
 *
 * Boundary:
 * - Read / Recall only
 * - No execution authority
 */


import {

    runtimeHealingConstitutionMemoryImprint

}
from "./RuntimeHealingConstitutionMemoryImprint";







export interface ConstitutionMemoryEntry {


    id:string;


    category:string;


    summary:string;


    evidence:string[];


    confidence:number;


    timestamp:number;


}








export interface ConstitutionMemorySnapshot {


    total:number;


    latest?:

        ConstitutionMemoryEntry;


    readonly:boolean;


}








export class RuntimeHealingConstitutionMemoryConsolidator {





    private memory:

        ConstitutionMemoryEntry[] = [];









    /**
     * Store normalized constitution memory
     */

    store(

        entry:

            ConstitutionMemoryEntry

    ){


        const exists =

            this.memory.some(

                item =>

                    item.id === entry.id

            );



        if(!exists){


            this.memory.push(

                entry

            );


        }


    }









    /**
     * Import awareness memory
     * from Constitution Memory Imprint
     */

    syncFromImprint(){



        const records =

            runtimeHealingConstitutionMemoryImprint

                .history();





        for(

            const record of records

        ){



            const exists =

                this.memory.some(

                    item =>

                        item.id === record.id

                );





            if(exists){

                continue;

            }







            this.store({

                id:

                    record.id,



                category:

                    record.category,



                summary:

                    record.content.message,



                evidence:

                    [

                        record.content.awareness,

                        record.content.warningLevel

                    ],



                confidence:

                    record.content.healthScore / 100,



                timestamp:

                    record.createdAt



            });



        }



    }









    /**
     * Snapshot current memory state
     */

    snapshot():

        ConstitutionMemorySnapshot {



        return {


            total:

                this.memory.length,



            latest:

                this.memory[

                    this.memory.length - 1

                ],



            readonly:

                true



        };


    }









    /**
     * Recall history
     */

    recall():

        ConstitutionMemoryEntry[] {



        return [

            ...this.memory

        ];


    }



}








export const runtimeHealingConstitutionMemoryConsolidator =

    new RuntimeHealingConstitutionMemoryConsolidator();