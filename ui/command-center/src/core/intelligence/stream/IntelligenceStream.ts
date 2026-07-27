// src/core/intelligence/stream/IntelligenceStream.ts


import type {

    IntelligenceEvent

} from "./IntelligenceEvent";





type IntelligenceSubscriber =


    (

        event:IntelligenceEvent

    )

    => void;





class IntelligenceStream {



    private events:IntelligenceEvent[] = [];



    private subscribers:

    IntelligenceSubscriber[] = [];





    publish(

        event:IntelligenceEvent

    ):void {



        this.events.push(

            event

        );



        this.subscribers.forEach(

            subscriber =>

                subscriber(event)

        );



    }







    subscribe(

        subscriber:IntelligenceSubscriber

    ):()=>void {



        this.subscribers.push(

            subscriber

        );




        return ()=>{


            this.subscribers =

            this.subscribers.filter(

                item => item !== subscriber

            );


        };


    }







    getRecent(

        limit:number = 20

    ):IntelligenceEvent[] {



        return this.events.slice(

            -limit

        );


    }







    clear():void {



        this.events = [];


    }



}





export const intelligenceStream =

new IntelligenceStream();