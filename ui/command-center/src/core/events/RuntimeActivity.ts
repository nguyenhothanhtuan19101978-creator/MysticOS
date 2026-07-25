// src/core/events/RuntimeActivity.ts


import {

    runtimeEventStream

}

from "./RuntimeEventStream";





export function logRuntimeActivity(

    source:string,

    message:string,

    type:string = "SYSTEM"

){


    runtimeEventStream.publish({


        id:

        crypto.randomUUID(),



        source,



        message,



        type,



        timestamp:

        Date.now()



    });


}