// src/core/events/RuntimeActivityLog.ts


import {


    runtimeEventBus


}

from "./RuntimeEventBus";




export function logRuntimeActivity(


    source:string,


    message:string,


    type:string = "INFO"


){



    runtimeEventBus.publish({


        id:

        crypto.randomUUID(),



        type,



        source,



        message,



        timestamp:

        Date.now()



    });


}