// src/core/interaction/InteractionService.ts


import {

    interactionManager

}

from "./InteractionManager";



import type {

    InteractionEvent

}

from "./InteractionEvent";





export class InteractionService {





interact(

    targetId:string

):InteractionEvent | null {



    const target =

        interactionManager
        .get(
            targetId
        );



    if(!target){


        console.warn(

            "Interaction target missing:",

            targetId

        );


        return null;


    }




    const event:InteractionEvent = {


        targetId:


            target.id,



        type:


            target.type,



        timestamp:


            Date.now(),



        payload:


            target.metadata



    };




    console.log(

        "⚡ Interaction:",

        event

    );




    return event;


}





}



export const interactionService =

new InteractionService();