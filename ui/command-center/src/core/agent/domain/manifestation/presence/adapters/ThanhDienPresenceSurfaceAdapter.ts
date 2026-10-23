/**
 * MCK-CONSCIOUSNESS-127
 *
 * ThanhDien Presence Surface Adapter
 *
 * Responsibility:
 * Converts ThanhDien presence state
 * into surface representation.
 *
 * Governance:
 *
 * - Observation only
 * - No identity mutation
 * - No runtime ownership
 * - Adapter only
 */

import type {
    ThanhDienPresenceState
} from "../ThanhDienPresenceState";


export interface ThanhDienPresenceSurfaceBinding {

    /**
     * Identity reference.
     */
    readonly identityId: string;


    /**
     * Current presence mode.
     */
    readonly presenceMode: string;


    /**
     * Presence intensity.
     */
    readonly intensity: number;


    /**
     * Evolution stage.
     */
    readonly evolutionStage: string;


    /**
     * Surface active state.
     */
    readonly active: boolean;


    /**
     * Evidence references.
     */
    readonly evidenceReferences:
        readonly string[];
}


/**
 * Converts presence state
 * into surface binding model.
 */
export function bindThanhDienPresenceSurface(
    state: ThanhDienPresenceState
): ThanhDienPresenceSurfaceBinding {

    return {

        identityId:
            state.identityId,


        presenceMode:
            state.presenceMode,


        intensity:
            normalizeIntensity(
                state.intensity
            ),


        evolutionStage:
            state.evolutionStage,


        active:
            true,


        evidenceReferences:
            [
                ...state.evidenceReferences,
                "presence-surface-binding"
            ]

    };
}


/**
 * Keeps intensity inside valid range.
 */
function normalizeIntensity(
    intensity: number
): number {

    return Math.max(
        0,
        Math.min(
            intensity,
            1
        )
    );

}