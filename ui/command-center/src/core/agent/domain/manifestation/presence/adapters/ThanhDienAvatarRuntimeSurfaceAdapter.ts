/**
 * MCK-CONSCIOUSNESS-127.8
 *
 * ThanhDien Avatar Runtime Surface Adapter
 *
 * Responsibility:
 * Converts presence runtime observation
 * into avatar surface representation.
 *
 * Governance:
 *
 * - Transformation only
 * - No identity mutation
 * - No rendering logic
 */

import type {
    ThanhDienPresenceState
} from "../ThanhDienPresenceState";


import type {
    ThanhDienConsciousnessAvatarSurface
} from "../ThanhDienConsciousnessAvatarSurface";


export interface ThanhDienAvatarRuntimeSurfaceAdapter {


    /**
     * Creates civilization avatar surface.
     */
    adapt(
        presenceState:
            ThanhDienPresenceState
    ):
        ThanhDienConsciousnessAvatarSurface;

}