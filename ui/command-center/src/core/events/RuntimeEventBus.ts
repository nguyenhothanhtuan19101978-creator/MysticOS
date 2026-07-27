// src/core/events/RuntimeEventBus.ts



export interface RuntimeEvent {


    id:string;


    type:string;


    source:string;


    message:string;


    timestamp:number;


    payload?:unknown;


}



export type RuntimeEventHandler =

(
    event:RuntimeEvent
)

=> void;





export class RuntimeEventBus {



    private listeners:

    RuntimeEventHandler[] = [];





    subscribe(

        handler:RuntimeEventHandler

    ){


        this.listeners.push(

            handler

        );


    }





    publish(

        eventOrType: RuntimeEvent | string,

        payload?: unknown

    ){



        let event:RuntimeEvent;



        if(typeof eventOrType === "string"){


            event = {


                id:

                crypto.randomUUID(),



                type:

                eventOrType,



                source:

                "Legacy",



                message:

                eventOrType,



                timestamp:

                Date.now(),



                payload

            };


        }

        else{


            event = eventOrType;


        }





        this.listeners

        .forEach(

            handler =>

            handler(event)

        );



    }



}





export const runtimeEventBus =

new RuntimeEventBus();

// Legacy compatibility bridge
// MysticOS old modules use eventBus name


export const eventBus =
    runtimeEventBus;