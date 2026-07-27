// src/core/intelligence/aggregator/IntelligenceAggregator.ts


import type {

    IntelligenceEvent

} from "../stream";





export interface IntelligenceSnapshot {


    total:number;


    runtime:number;


    command:number;


    learning:number;


    decision:number;


    latest?: IntelligenceEvent;


}






class IntelligenceAggregator {



    private events:

    IntelligenceEvent[] = [];







    push(

        event:IntelligenceEvent

    ):void {



        this.events.push(

            event

        );




        if(

            this.events.length > 100

        ){

            this.events.shift();

        }



    }







    snapshot():

    IntelligenceSnapshot {



        return {



            total:

                this.events.length,




            runtime:

                this.count(

                    "RUNTIME"

                ),




            command:

                this.count(

                    "COMMAND"

                ),




            learning:

                this.count(

                    "LEARNING"

                ),




            decision:

                this.count(

                    "DECISION"

                ),




            latest:

                this.events.at(-1)



        };


    }







    getEvents():

    IntelligenceEvent[] {



        return [

            ...this.events

        ];


    }







    clear():void {



        this.events = [];

    }







    private count(

        type:string

    ):number {



        return this.events.filter(

            event =>

                event.type === type

        ).length;


    }



}







export const intelligenceAggregator =

new IntelligenceAggregator();