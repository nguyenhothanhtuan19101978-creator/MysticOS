// src/core/events/RuntimeLogger.ts


import {

    runtimeEventStore

} from "./RuntimeEventStore";



export function logRuntimeActivity(

    type:string,

    message:string,

    source:string = "system",

    payload?:unknown

):void {


    runtimeEventStore.publish({

        id:
            crypto.randomUUID(),

        type,

        source,

        message,

        timestamp:
            Date.now(),

        payload

    });


}