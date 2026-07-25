// src/core/intelligence/runtime/RuntimeEventCollector.ts

import {
    kernel
} from "../../kernel";

import type {
    RuntimeEvent
} from "./RuntimeEvent";

import {
    RuntimeEventStore
} from "./RuntimeEventStore";



export class RuntimeEventCollector {

    private readonly store:
    RuntimeEventStore;

constructor(
    store: RuntimeEventStore
){

    this.store = store;

}



    start(): void {

        this.listen(
            "kernel.initialized",
            "kernel",
            "info"
        );

        this.listen(
            "kernel.started",
            "kernel",
            "info"
        );

        this.listen(
            "kernel.shutdown",
            "kernel",
            "warning"
        );

        this.listen(
            "world.entered",
            "world",
            "info"
        );

    }



    private listen(

        eventName:string,

        source:string,

        level:
            "info"
            |"warning"
            |"error"
            |"critical"

    ){

        kernel.eventBus.on(

            eventName,

            (...args:unknown[])=>{

                const event:RuntimeEvent={

                    id:
                        crypto.randomUUID(),

                    timestamp:
                        Date.now(),

                    type:
                        eventName,

                    source,

                    level,

                    payload:
                        args

                };

                this.store.add(
                    event
                );

            }

        );

    }

}