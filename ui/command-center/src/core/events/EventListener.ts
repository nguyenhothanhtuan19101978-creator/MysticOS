// src/core/events/EventListener.ts


import type {
    EntityEvent
}
from "./EntityEvent";



export interface EventListener {


    eventType:string;


    handle(

        event:EntityEvent

    ):void;


}