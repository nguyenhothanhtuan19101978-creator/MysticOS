/**
 * MCK-CONSCIOUSNESS-127.12
 *
 * ThanhDien Avatar Presence Runtime Provider
 *
 * Responsibility:
 * Provides living avatar runtime surface.
 *
 * Governance:
 *
 * - Runtime observation only
 * - No identity mutation
 * - No rendering logic
 */

import type {
    ThanhDienPresenceState
} from "../ThanhDienPresenceState";

import type {
    ThanhDienConsciousnessAvatarSurface
} from "../ThanhDienConsciousnessAvatarSurface";

import type {
    ThanhDienAvatarRuntimeSurfaceAdapter
} from "./ThanhDienAvatarRuntimeSurfaceAdapter";


export class ThanhDienAvatarPresenceRuntimeProvider {

    private readonly presenceState:
        ThanhDienPresenceState;


    private readonly adapter:
        ThanhDienAvatarRuntimeSurfaceAdapter;


    constructor(
        presenceState:
            ThanhDienPresenceState,

        adapter:
            ThanhDienAvatarRuntimeSurfaceAdapter
    ) {

        this.presenceState =
            presenceState;

        this.adapter =
            adapter;
    }


    provide():
        ThanhDienConsciousnessAvatarSurface {

        return this.adapter.adapt(
            this.presenceState
        );
    }

}