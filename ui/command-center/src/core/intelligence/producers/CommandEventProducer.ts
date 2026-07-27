// src/core/intelligence/producers/CommandEventProducer.ts


import {

    intelligenceStream,

} from "../stream";



import type {

    IntelligenceEvent,

} from "../stream";





class CommandEventProducer {



    emit(

        message:string,

        payload?:unknown

    ):void {



        const event:IntelligenceEvent = {



            id:

                crypto.randomUUID(),




            type:

                "COMMAND",




            source:

                "CommandCore",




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






export const commandEventProducer =

new CommandEventProducer();