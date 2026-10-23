/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Intelligence Model
 *
 * MCK-019.C.6.6.2
 */


import type {
    ArchitectureState
} from "./ArchitectureState";





export class ArchitectureIntelligence {


    private readonly state:
    ArchitectureState;





    constructor(
        state:ArchitectureState
    ){

        this.state =
            state;

    }





    getState():
    ArchitectureState {

        return this.state;

    }





    isHealthy():
    boolean {


        return (

            this.state.healthStatus === "EXCELLENT"

            ||

            this.state.healthStatus === "GOOD"

        );


    }


}