/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Stream
 *
 * Publishes architecture updates.
 *
 * MCK-019.C.6.6.2.4
 */


import type {
    ArchitectureEvent
} from "./ArchitectureEvent";





type Listener =
(
    event:ArchitectureEvent
)=>void;







export class ArchitectureStream {



    private listeners:
    Listener[] = [];







    subscribe(
        listener:Listener
    ){

        this.listeners.push(
            listener
        );


    }







    publish(
        event:ArchitectureEvent
    ){


        for(
            const listener of this.listeners
        ){

            listener(
                event
            );

        }


    }







    clear(){


        this.listeners = [];


    }



}