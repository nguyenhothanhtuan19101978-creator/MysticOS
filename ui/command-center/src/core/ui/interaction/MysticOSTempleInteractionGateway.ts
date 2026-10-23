import type {
    MysticOSInteractionEvent
}
from "./MysticOSInteractionContract";


import {
    createMysticOSInteractionEvent
}
from "./MysticOSInteractionFactory";



export class MysticOSTempleInteractionGateway {


    openSurface(
        target:
        | "FOUNDER"
        | "RUNTIME"
        | "INTELLIGENCE"
        | "GOVERNANCE"
        | "EVOLUTION"
        | "STRATEGIC_PLANNING"
    ):MysticOSInteractionEvent {


        return createMysticOSInteractionEvent(

            "OPEN_SURFACE",

            target,

            "MYSTIC_TEMPLE"

        );

    }



    focusSurface(
        target:
        | "FOUNDER"
        | "RUNTIME"
        | "INTELLIGENCE"
        | "GOVERNANCE"
        | "EVOLUTION"
        | "STRATEGIC_PLANNING"
    ):MysticOSInteractionEvent {


        return createMysticOSInteractionEvent(

            "FOCUS_SURFACE",

            target,

            "MYSTIC_TEMPLE"

        );

    }


}