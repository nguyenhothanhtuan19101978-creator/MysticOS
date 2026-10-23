/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Runtime Service
 *
 * MCK-019.C.6.6.2
 */


import {
    ArchitectureIntelligence
} from "./ArchitectureIntelligence";


import type {
    ArchitectureState
} from "./ArchitectureState";







export class ArchitectureService {


    private intelligence:
    ArchitectureIntelligence | null = null;






    update(
        state:ArchitectureState
    ){

        this.intelligence =
            new ArchitectureIntelligence(
                state
            );

    }







    getIntelligence():

    ArchitectureIntelligence | null {


        return this.intelligence;


    }



}