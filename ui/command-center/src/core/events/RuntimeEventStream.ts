// src/core/events/RuntimeEventStream.ts


import type {

    RuntimeEvent

}

from "./RuntimeEvent";





export class RuntimeEventStream {



    private events:

    RuntimeEvent[] = [];



    private listeners:

    Array<(event:RuntimeEvent)=>void> = [];





    publish(

        event:RuntimeEvent

    ){


        this.events.push(

            event

        );



        this.listeners.forEach(

            listener =>

                listener(event)

        );


    }





    subscribe(

        listener:(event:RuntimeEvent)=>void

    ){


        this.listeners.push(

            listener

        );



        return ()=>{


            this.listeners =

            this.listeners.filter(

                item => item !== listener

            );


        };


    }





    latest(

        limit:number = 20

    ):RuntimeEvent[]{


        return this.events.slice(

            -limit

        );


    }





    count(){

        return this.events.length;

    }





    clear(){


        this.events = [];


    }



}





export const runtimeEventStream =

new RuntimeEventStream();