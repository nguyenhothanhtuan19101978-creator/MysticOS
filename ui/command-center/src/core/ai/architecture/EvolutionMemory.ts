/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Memory
 *
 * Runtime storage for architecture evolution history.
 *
 * MCK-019.C.6.6.6
 */



import type {
    EvolutionRecord
} from "./EvolutionRecord";







export class EvolutionMemory {




    private records:
    EvolutionRecord[];







    constructor(){


        this.records = [];


    }









    /**
     * Save evolution experience
     */
    save(
        record:EvolutionRecord
    ){

        this.records.push(
            record
        );


    }









    /**
     * Load all evolution history
     */
    load():
    EvolutionRecord[] {


        return [
            ...this.records
        ];


    }









    /**
     * Get latest evolution
     */
    latest():
    EvolutionRecord | null {


        if(
            this.records.length === 0
        ){

            return null;

        }



        return this.records[
            this.records.length - 1
        ];


    }









    /**
     * Clear memory
     */
    clear(){


        this.records = [];


    }





}