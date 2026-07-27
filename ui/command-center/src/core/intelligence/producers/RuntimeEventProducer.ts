// src/core/intelligence/producers/RuntimeEventProducer.ts


import {

    intelligenceStream,

} from "../stream";



import type {

    IntelligenceEvent,

} from "../stream";





class RuntimeEventProducer {



    emit(

        message:string,

        payload?:unknown

    ):void {



        const event:IntelligenceEvent = {


            id:

                crypto.randomUUID(),



            type:

                "RUNTIME",



            source:

                "RuntimeCore",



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




export const runtimeEventProducer =

new RuntimeEventProducer();