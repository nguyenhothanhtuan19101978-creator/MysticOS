import type {
    MysticOSInteractionAction,
    MysticOSInteractionTarget,
    MysticOSInteractionEvent
}
from "./MysticOSInteractionContract";



export function createMysticOSInteractionEvent(

    action:MysticOSInteractionAction,

    target:MysticOSInteractionTarget,

    source:string,

    payload?:unknown

):MysticOSInteractionEvent {


    return {

        id:
            crypto.randomUUID(),


        action,


        target,


        source,


        timestamp:
            Date.now(),


        payload

    };

}