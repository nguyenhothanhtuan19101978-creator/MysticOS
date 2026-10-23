/**
 * MCK-CONSCIOUSNESS-127.12
 *
 * ThanhDien Living Avatar Runtime Bridge
 *
 * Responsibility:
 * Projects presence domain state
 * into living avatar runtime state.
 *
 * Governance:
 *
 * - Projection only
 * - No identity mutation
 * - No domain ownership
 * - Runtime observation bridge
 */

import type {
    ThanhDienPresenceState
} from "./ThanhDienPresenceState";


export interface ThanhDienLivingAvatarRuntimeState {

    readonly identityId: string;


    readonly presenceMode: string;


    readonly intensity: number;


    readonly evolutionStage: string;


    readonly active: boolean;

}


/**
 * Runtime bridge.
 *
 * Pure projection service.
 */
export class ThanhDienLivingAvatarRuntimeBridge {


    project(
        state: ThanhDienPresenceState
    ): ThanhDienLivingAvatarRuntimeState {


        return {

            identityId:
                state.identityId,


            presenceMode:
                state.presenceMode,


            intensity:
                state.intensity,


            evolutionStage:
                state.evolutionStage,


            active:
                state.intensity > 0

        };

    }

}


/**
 * Factory.
 */
export function createThanhDienLivingAvatarRuntimeBridge(
    state: ThanhDienPresenceState
): ThanhDienLivingAvatarRuntimeState {


    const bridge =
        new ThanhDienLivingAvatarRuntimeBridge();


    return bridge.project(
        state
    );

}