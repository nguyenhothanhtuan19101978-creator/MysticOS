// src/core/intelligence/producers/LearningEventProducer.ts


import {

    intelligenceStream,

} from "../stream";



import type {

    IntelligenceEvent,

} from "../stream";





class LearningEventProducer {



    emit(

        message:string,

        payload?:unknown

    ):void {



        const event:IntelligenceEvent = {



            id:

                crypto.randomUUID(),




            type:

                "LEARNING",




            source:

                "LearningCore",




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





export const learningEventProducer =

new LearningEventProducer();