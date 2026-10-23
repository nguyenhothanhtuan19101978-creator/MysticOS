/**
 * MCK-CONSCIOUSNESS-127.3
 *
 * ThanhDien Presence Visual Binding Adapter
 *
 * Responsibility:
 * Converts presence observation state
 * into visual surface binding contract.
 *
 * Governance:
 *
 * - No rendering logic
 * - No identity mutation
 * - No runtime ownership
 * - Adapter only
 */

import type {
    ThanhDienPresenceState
} from "../ThanhDienPresenceState";


export interface ThanhDienPresenceVisualBinding {

    /**
     * Identity reference.
     */
    readonly identityId: string;


    /**
     * Visual presence mode.
     */
    readonly presenceMode: string;


    /**
     * Visual intensity.
     */
    readonly intensity: number;


    /**
     * Evolution representation.
     */
    readonly evolutionStage: string;


    /**
     * Surface activation state.
     */
    readonly active: boolean;


    /**
     * Evidence references.
     */
    readonly evidenceReferences:
        readonly string[];
}


/**
 * Maps Presence State
 * into visual binding surface.
 *
 * Pure adapter function.
 */
export function bindThanhDienPresenceVisual(
    state: ThanhDienPresenceState
): ThanhDienPresenceVisualBinding {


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
                "visual-presence-binding"
            ]
    };
}


/**
 * Keeps visual intensity inside contract range.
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
export class ThanhDienPresenceVisualAdapter {

    bind(
        state: ThanhDienPresenceState
    ): ThanhDienPresenceVisualBinding {

        return bindThanhDienPresenceVisual(
            state
        );

    }

}