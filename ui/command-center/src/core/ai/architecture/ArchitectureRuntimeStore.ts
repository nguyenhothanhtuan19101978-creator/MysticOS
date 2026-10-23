/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Runtime Store
 *
 * Stores latest architecture intelligence state.
 *
 * MCK-019.C.6.6.2.3
 */


import type {
    ArchitectureState
} from "./ArchitectureState";





export class ArchitectureRuntimeStore {



    private state:
    ArchitectureState | null = null;





    update(
        state:ArchitectureState
    ){

        this.state =
            state;

    }





    get():

    ArchitectureState | null {


        return this.state;


    }




}