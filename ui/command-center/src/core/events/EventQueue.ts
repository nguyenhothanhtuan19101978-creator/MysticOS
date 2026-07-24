// src/core/event/EventQueue.ts


import type {

    EntityEvent

}

from "./EntityEvent";





export class EventQueue {



private queue:

EntityEvent[]

=

[];





push(
    event:EntityEvent
){

    this.queue.push(
        event
    );

}





pop(){

    return this.queue.shift();

}





size(){

    return this.queue.length;

}



}