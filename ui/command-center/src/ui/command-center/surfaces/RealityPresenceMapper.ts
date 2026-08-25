/**
 * MysticOS Reality Presence Mapper
 *
 * MCK-UI-REALITY-010
 *
 * Projects the authoritative MysticRealityState presence
 * into the Living Command Surface visualization layer.
 *
 * Boundary:
 *
 * Reality State
 *      ↓
 * Reality Presence View Model
 *
 * MUST NOT contain:
 * - execution logic
 * - decision logic
 * - persistence
 * - mutation of Reality
 */

import type {
    MysticRealityState,
} from "../../../core/intelligence/reality-foundation/state/MysticRealityState";


export interface RealityPresenceViewModel {

    active:
        boolean;

    entities:
        string[];

    count:
        number;

}


export function mapRealityPresence(
    realityState:
        MysticRealityState
):
RealityPresenceViewModel {

    const entities =
        Array.isArray(
            realityState.presence?.entities
        )
            ? realityState.presence.entities
            : [];


    return {

        active:
            entities.length > 0,

        entities:
            [...entities],

        count:
            entities.length,

    };

}