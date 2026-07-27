/**
 * MysticOS Memory Intelligence Subscriber
 *
 * Bridge:
 *
 * Memory Event
 *
 *      |
 *      v
 *
 * Intelligence Loop
 *
 *
 * Subscriber không biết MemoryService.
 * Chỉ lắng nghe IntelligenceBus.
 */


import {

    IntelligenceBus,
    IntelligenceEvents,
    intelligenceLoop

}

from "../";



import type {

    IntelligenceMessage

}

from "../bus";





class MemoryIntelligenceSubscriber {



    private unsubscribe:
        (() => void) | null = null;





    start(): void {


        if(
            this.unsubscribe
        ){

            return;

        }



        this.unsubscribe =

            IntelligenceBus.subscribe(

                IntelligenceEvents.MEMORY_CREATED,


                (
                    message:
                    IntelligenceMessage

                ) => {


                    this.handle(
                        message
                    );


                }

            );


        console.log(

            "🧠 Memory Intelligence Subscriber Started"

        );


    }







    stop(): void {


        if(
            this.unsubscribe
        ){

            this.unsubscribe();


            this.unsubscribe = null;

        }


        console.log(

            "🧠 Memory Intelligence Subscriber Stopped"

        );


    }







    private handle(
        message: IntelligenceMessage
    ): void {


        console.log(

            "🧠 Memory Event Received",

            message

        );



        intelligenceLoop.recordEvent();


    }



}





export const memoryIntelligenceSubscriber =

    new MemoryIntelligenceSubscriber();