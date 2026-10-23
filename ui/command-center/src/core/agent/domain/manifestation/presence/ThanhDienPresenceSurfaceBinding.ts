/**
 * MCK-CONSCIOUSNESS-127.5
 *
 * ThanhDien Presence Surface Binding
 *
 * Responsibility:
 * Binds presence observation
 * into civilization surface representation.
 *
 * Governance:
 *
 * - Observation bridge only
 * - No identity mutation
 * - No UI rendering
 */

import type {
    ThanhDienPresenceState
} from "./ThanhDienPresenceState";


import type {
    ThanhDienPresenceVisualAdapter
} from "./adapters/ThanhDienPresenceVisualAdapter";


export interface ThanhDienPresenceSurfaceBinding {

    /**
     * Stable identity reference.
     */
    readonly identityId: string;


    /**
     * Source presence state.
     */
    readonly presenceState:
        ThanhDienPresenceState;


    /**
     * Visual representation adapter.
     */
    readonly visualAdapter:
        ThanhDienPresenceVisualAdapter;


    /**
     * Binding timestamp.
     */
    readonly createdAt: string;

}