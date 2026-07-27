/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Runtime Listener
 *
 * Receives architecture events
 * and updates runtime state.
 *
 * MCK-019.C.6.6.2.5
 */


import {
    ArchitectureRuntimeStore
} from "./ArchitectureRuntimeStore";


import {
    ArchitectureService
} from "./ArchitectureService";


import type {
    ArchitectureEvent
} from "./ArchitectureEvent";







export class ArchitectureRuntimeListener {



    private store:
    ArchitectureRuntimeStore;



    private service:
    ArchitectureService;







    constructor(
        store:ArchitectureRuntimeStore,
        service:ArchitectureService
    ){

        this.store =
            store;


        this.service =
            service;

    }







    handle(
        event:ArchitectureEvent
    ){


        this.store.update(
            event.state
        );



        this.service.update(
            event.state
        );


    }





}