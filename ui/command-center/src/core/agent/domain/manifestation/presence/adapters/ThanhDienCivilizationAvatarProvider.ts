/**
 * MCK-CONSCIOUSNESS-127.7
 *
 * ThanhDien Civilization Avatar Provider
 *
 * Responsibility:
 * Provides consciousness avatar surface
 * for civilization UI consumption.
 *
 * Governance:
 *
 * - Read-only provider
 * - No identity mutation
 * - No rendering logic
 */

import type {
    ThanhDienConsciousnessAvatarSurface
} from "../ThanhDienConsciousnessAvatarSurface";


export interface ThanhDienCivilizationAvatarProvider {


    /**
     * Provides current avatar surface.
     */
    provide():
        ThanhDienConsciousnessAvatarSurface;


}