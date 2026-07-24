// src/core/events/EventRegistry.ts


import type {
    EventListener
}
from "./EventListener";



export class EventRegistry {



    private listeners:

    EventListener[]

    = [];





    register(

        listener: EventListener

    ): void {


        this.listeners.push(

            listener

        );


    }





    unregister(

        listener: EventListener

    ): void {


        this.listeners =

            this.listeners.filter(

                item => item !== listener

            );


    }





    getListeners(

        eventType:string

    ): EventListener[] {


        return this.listeners.filter(

            item =>

                item.eventType === eventType

        );


    }





    hasListener(

        eventType:string

    ): boolean {


        return this.listeners.some(

            item =>

                item.eventType === eventType

        );


    }





    clear():void {


        this.listeners = [];


    }





    getAll():EventListener[] {


        return [

            ...this.listeners

        ];


    }


}





export const eventRegistry =

new EventRegistry();