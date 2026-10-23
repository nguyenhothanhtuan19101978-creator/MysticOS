/**
 * MysticOS Runtime Event Dispatcher
 *
 * MUI-003.4 Phase 2
 *
 * Runtime Event
 *        |
 *        v
 * Runtime Intelligence Bridge
 *        |
 *        v
 * Intelligence Bus
 *
 */


import type {
    RuntimeEvent
} from "./RuntimeEvent";


import {
    RuntimeEventStore
} from "./RuntimeEventStore";


import {
    runtimeIntelligenceBridge
} from "./RuntimeIntelligenceBridge";




export class RuntimeEventDispatcher {



    private readonly store:
        RuntimeEventStore;



    private cursor = 0;



    constructor(
        store: RuntimeEventStore
    ){

        this.store = store;

    }





    dispatch(): void {


        const events =
            this.store.getAll();



        const pending =
            events.slice(
                this.cursor
            );



        pending.forEach(

            (
                event: RuntimeEvent
            ) => {


                runtimeIntelligenceBridge
                    .publish(
                        event
                    );


            }

        );



        this.cursor =
            events.length;


    }



}




export function createRuntimeEventDispatcher(
    store: RuntimeEventStore
){

    return new RuntimeEventDispatcher(
        store
    );

}

