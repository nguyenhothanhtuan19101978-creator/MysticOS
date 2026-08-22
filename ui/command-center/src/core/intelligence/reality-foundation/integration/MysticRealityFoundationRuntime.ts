/**
 * MCK-MYSTICOS-REALITY-FOUNDATION-INTEGRATION-001
 *
 * Civilization Runtime Core Integration
 *
 * Connect:
 * Observation
 * Event
 * Reality State
 */


import {
    MysticObservationBus
}
from "../observation/MysticObservationBus";


import type {
    MysticObservation
}
from "../observation/MysticObservationBus";


import {
    createInitialRealityState
}
from "../state/MysticRealityState";


import type {
    MysticRealityState
}
from "../state/MysticRealityState";



export class MysticRealityFoundationRuntime {


    private state: MysticRealityState;


    private observationBus: MysticObservationBus;



    constructor(
        observationBus: MysticObservationBus
    ){

        this.observationBus =
        observationBus;


        this.state =
        createInitialRealityState();

    }



    observe(
        observation: MysticObservation
    ){

        const event =
        this.observationBus
        .observe(
            observation
        );



        this.state = {


            ...this.state,


            intelligence: {

                activeModule:
                observation.observer,


                confidence:
                1

            },


            timestamp:
            event.timestamp

        };



        return this.state;

    }



    getState(){

        return this.state;

    }


}