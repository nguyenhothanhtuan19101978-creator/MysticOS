// src/core/events/RuntimeEventStream.ts


import {

    runtimeEventStore

} from "./RuntimeEventStore";


import type {

    RuntimeEvent

} from "./RuntimeEvent";






class RuntimeEventStream {



    /**
     * Get all runtime events
     */
    list(): RuntimeEvent[] {


        return runtimeEventStore.list();


    }







    /**
     * Get latest events
     */
    latest(
        count:number = 20
    ): RuntimeEvent[] {


        return runtimeEventStore.latest(
            count
        );


    }







    /**
     * Count events
     */
    count():number {


        return runtimeEventStore.count();


    }







    /**
     * Subscribe realtime events
     */
    subscribe(
        callback:
        (
            event:RuntimeEvent
        ) => void
    ){


        return runtimeEventStore.subscribe(
            callback
        );


    }







    /**
     * Publish event
     */
    publish(event: RuntimeEvent): void {
  console.log("[TRACE RuntimeEventStream] PUBLISH ENTER");

  runtimeEventStore.publish(event);

  console.log("[TRACE RuntimeEventStream] PUBLISH EXIT");
}




}







export const runtimeEventStream =
    new RuntimeEventStream();