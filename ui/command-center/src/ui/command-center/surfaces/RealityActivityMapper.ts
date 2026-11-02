/**
 * MysticOS Reality Activity Mapper
 *
 * MCK-UI-REALITY-010
 *
 * Projects authoritative Reality operation state
 * into a lightweight Living Activity view model.
 *
 * Boundary:
 *
 * Reality State
 *      ↓
 * Reality Activity View Model
 *
 * MUST NOT contain:
 * - execution logic
 * - command dispatch
 * - persistence
 * - Reality mutation
 */

import type {
    MysticRealityState,
} from "../../../core/intelligence/reality-foundation/state/MysticRealityState";


export type RealityActivityState =
    | "QUIET"
    | "ACTIVE"
    | "COMPLETED"
    | "FAILED";


export interface RealityActivityViewModel {

    state:
        RealityActivityState;

    workflow:
        string;

    active:
        boolean;

    intensity:
        number;

}


export function mapRealityActivity(

    realityState:
        MysticRealityState

):
RealityActivityViewModel {

    const operation =
        realityState?.operation;


    /*
     * Visualization boundary safety.
     *
     * Reality may be temporarily unavailable,
     * partially constructed, or supplied by a
     * legacy runtime adapter.
     *
     * The mapper must never crash the UI.
     *
     * Missing operation state is represented
     * as a quiet Reality surface.
     */

    if (!operation) {

        return {

            state:
                "QUIET",

            workflow:
                "none",

            active:
                false,

            intensity:
                0.15,

        };

    }


    switch (operation.status) {

        case "RUNNING":

            return {

                state:
                    "ACTIVE",

                workflow:
                    operation.activeWorkflow,

                active:
                    true,

                intensity:
                    1,

            };


        case "COMPLETED":

            return {

                state:
                    "COMPLETED",

                workflow:
                    operation.activeWorkflow,

                active:
                    false,

                intensity:
                    0.55,

            };


        case "FAILED":

            return {

                state:
                    "FAILED",

                workflow:
                    operation.activeWorkflow,

                active:
                    false,

                intensity:
                    0.75,

            };


        case "IDLE":
            // falls through
        default:

            return {

                state:
                    "QUIET",

                workflow:
                    operation.activeWorkflow,

                active:
                    false,

                intensity:
                    0.15,

            };

    }

}