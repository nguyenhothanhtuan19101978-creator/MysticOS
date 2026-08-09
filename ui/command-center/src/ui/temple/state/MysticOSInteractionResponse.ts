import type {
    MysticOSInteractionResponseContract
} from "../contracts/MysticOSInteractionResponseContract";


import type {
    MysticOSInteractionState
} from "../contracts/MysticOSInteractionStateContract";



export function resolveMysticOSInteractionResponse(

    interaction:
        MysticOSInteractionState

): MysticOSInteractionResponseContract {


    if (!interaction.active) {

        return {

            type:
                "IDLE",

            active:
                false,

            message:
                "No active interaction",

            timestamp:
                Date.now()

        };

    }



    return {

        type:
            "ACKNOWLEDGED",

        active:
            true,

        message:
            `Intent ${interaction.intent} acknowledged`,

        timestamp:
            Date.now()

    };

}