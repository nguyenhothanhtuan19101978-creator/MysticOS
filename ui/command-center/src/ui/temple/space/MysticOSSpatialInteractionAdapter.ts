import type {
    MysticOSInteractionState
} from "../contracts/MysticOSInteractionStateContract";


export interface MysticOSSpatialInteractionContext {

    surfaceId:
        string;

    intent:
        MysticOSInteractionState["intent"];

    active:
        boolean;

    timestamp:
        number;

}


export function resolveSpatialInteraction(
    interaction: MysticOSInteractionState
): MysticOSSpatialInteractionContext {

    return {

        surfaceId:
            "mysticos-spatial-command-surface",

        intent:
            interaction.intent,

        active:
            interaction.active,

        timestamp:
            interaction.timestamp

    };

}