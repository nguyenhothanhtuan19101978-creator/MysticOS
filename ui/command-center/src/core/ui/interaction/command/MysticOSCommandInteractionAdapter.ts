import type {
    MysticOSUserCommand
}
from "./MysticOSUserCommandContract";


import type {
    MysticOSInteractionEvent
}
from "../MysticOSInteractionContract";



export function mapCommandToInteraction(

    command:MysticOSUserCommand

):MysticOSInteractionEvent {


    return {

        id:
            command.id,


        action:
            command.type === "OPEN"
            ?
            "OPEN_SURFACE"
            :
            "FOCUS_SURFACE",


        target:
        command.target as MysticOSInteractionEvent["target"],


        source:
            command.source,


        timestamp:
            command.timestamp,


        payload:
            command.payload

    };

}
