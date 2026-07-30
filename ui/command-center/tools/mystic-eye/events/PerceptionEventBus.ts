/**
 * Mystic Eye Perception Event Bus
 *
 * MXA-EYE-006.A.1
 */


import {
 PerceptionEvent
}
from "./PerceptionEvent";



export class PerceptionEventBus {


    private events:
    PerceptionEvent[] = [];



    publish(
        event:PerceptionEvent
    ){


        this.events.push(event);


        return event;


    }



    history(){


        return this.events;


    }



}
