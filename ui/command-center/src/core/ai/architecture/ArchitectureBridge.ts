/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Bridge
 *
 * Connects Intelligence Engine
 * with Runtime Event System.
 *
 * MCK-019.C.6.6.2.5
 */


import {
    ArchitectureService
} from "./ArchitectureService";


import {
    ArchitectureRuntimeStore
} from "./ArchitectureRuntimeStore";


import {
    ArchitectureEventBus
} from "./ArchitectureEventBus";


import type {
    ArchitectureState
} from "./ArchitectureState";


import type {
    ArchitectureEvent
} from "./ArchitectureEvent";







export class ArchitectureBridge {



    private service:
    ArchitectureService;



    private store:
    ArchitectureRuntimeStore;



    private eventBus:
    ArchitectureEventBus;







    constructor(){


        this.service =
            new ArchitectureService();



        this.store =
            new ArchitectureRuntimeStore();



        this.eventBus =
            new ArchitectureEventBus();


    }







    publish(
        state:ArchitectureState
    ){


        const event:
        ArchitectureEvent =
        {

            type:
            "ARCHITECTURE_UPDATED",


            state,


            timestamp:
            new Date()
                .toISOString()

        };



        this.eventBus.emit(
            event
        );


    }







    getState(){

        return this.store.get();

    }







    getService(){

        return this.service;

    }





}