// src/core/intelligence/producers/DecisionEventProducer.ts


import {

    intelligenceStream,

} from "../stream";



import type {

    IntelligenceEvent,

} from "../stream";





class DecisionEventProducer {



    emit(

        message:string,

        payload?:unknown

    ):void {



        const event:IntelligenceEvent = {



            id:

                crypto.randomUUID(),




            type:

                "DECISION",




            source:

                "DecisionCore",




            message,




            timestamp:

                Date.now(),




            payload,



        };




        intelligenceStream.publish(

            event

        );



    }



}





export const decisionEventProducer =

new DecisionEventProducer();