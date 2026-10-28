import type {
    MysticOSSpatialAwarenessContract
} from "../contracts/MysticOSSpatialAwarenessContract";


import type {
    MysticOSInteractionState
} from "../contracts/MysticOSInteractionStateContract";



export function resolveMysticOSSpatialAwareness(

    interaction:
        MysticOSInteractionState

): MysticOSSpatialAwarenessContract {


    if (!interaction.active) {

        return {

            level:
                "DORMANT",

            focused:
                false,

            interactionActive:
                false,

            message:
                "Spatial field dormant",

            timestamp:
                Date.now()

        };

    }



    return {

        level:
            "ACTIVE",

        focused:
            true,

        interactionActive:
            true,

        message:
            `Spatial awareness engaged: ${interaction.intent}`,

        timestamp:
            Date.now()

    };

}