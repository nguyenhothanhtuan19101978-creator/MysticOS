import type {
    MysticOSSpatialAwarenessContract
} from "../contracts/MysticOSSpatialAwarenessContract";

import type {
    MysticOSInteractionState
} from "../contracts/MysticOSInteractionStateContract";

import {
    resolveMysticOSSpatialAwareness
} from "../state/MysticOSSpatialAwareness";


export function resolveSpatialAwareness(
    interaction: MysticOSInteractionState
): MysticOSSpatialAwarenessContract {

    return resolveMysticOSSpatialAwareness(
        interaction
    );

}