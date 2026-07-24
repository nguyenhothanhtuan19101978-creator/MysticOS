// src/core/event/EventDispatcher.ts


import type {

    EntityEvent

}

from "./EntityEvent";


import type {

    EventListener

}

from "./EventListener";





export class EventDispatcher {



private listeners:

Map<string,EventListener[]>

=

new Map();





register(

    listener:EventListener

){


    const list =

        this.listeners.get(

            listener.eventType

        )
        ||
        [];



    list.push(
        listener
    );


    this.listeners.set(

        listener.eventType,

        list

    );


}





dispatch(

    event:EntityEvent

){



    const listeners =

        this.listeners.get(

            event.type

        )
        ||
        [];



    for(
        const listener
        of listeners
    ){

        listener.handle(
            event
        );

    }


}



}