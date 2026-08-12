/**
 * MCK-CONSCIOUSNESS-127.13
 *
 * Civilization Avatar Presence UI Binding
 *
 * Responsibility:
 * Maps living avatar runtime state
 * into UI presentation contract.
 *
 * Governance:
 *
 * - UI observation only
 * - No domain mutation
 * - No intelligence execution
 */


import type {
    ThanhDienLivingAvatarRuntimeState
} from "../../../core/agent/domain/manifestation/presence/ThanhDienLivingAvatarRuntimeBridge";
export interface CivilizationAvatarPresenceBinding {

    readonly identityId: string;

    readonly presenceMode: string;

    readonly intensity: number;

    readonly evolutionStage: string;

    readonly visible: boolean;

}


export function bindCivilizationAvatarPresence(
    runtime:
        ThanhDienLivingAvatarRuntimeState
):
    CivilizationAvatarPresenceBinding {

    return {

        identityId:
            runtime.identityId,

        presenceMode:
            runtime.presenceMode,

        intensity:
            runtime.intensity,

        evolutionStage:
            runtime.evolutionStage,

        visible:
            runtime.active

    };

}