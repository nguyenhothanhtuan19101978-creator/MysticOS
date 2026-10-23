/**
 * MCK-CONSCIOUSNESS-127.12
 *
 * ThanhDien Living Avatar Runtime Bridge Test
 *
 * Responsibility:
 * Verifies projection from
 * Presence State
 * into Living Avatar Runtime State.
 *
 * Governance:
 *
 * - Test only
 * - No domain mutation
 * - No runtime ownership
 */

import {
    describe,
    expect,
    it
} from "vitest";


import {
    createThanhDienLivingAvatarRuntimeBridge
}
from "../ThanhDienLivingAvatarRuntimeBridge";


import type {
    ThanhDienPresenceState
}
from "../ThanhDienPresenceState";


describe(
    "ThanhDien Living Avatar Runtime Bridge",
    () => {


        it(
            "should project presence state into living avatar runtime state",
            () => {


                const state:
                    ThanhDienPresenceState =
                {

                    identityId:
                        "thanh-dien-core",


                    presenceMode:
                        "ACTIVE",


                    intensity:
                        0.85,


                    evolutionStage:
                        "ADVANCED",


                    contextSignals:
                        [
                            "civilization-awareness",
                            "collective-intelligence"
                        ],


                    evidenceReferences:
                        [
                            "presence-evidence-001"
                        ],


                    surfaceBindable:
                        true,


                    createdAt:
                        "2026-08-12T10:00:00.000Z"

                };


                const runtime =
                    createThanhDienLivingAvatarRuntimeBridge(
                        state
                    );


                expect(
                    runtime.identityId
                )
                .toBe(
                    "thanh-dien-core"
                );


                expect(
                    runtime.presenceMode
                )
                .toBe(
                    "ACTIVE"
                );


                expect(
                    runtime.intensity
                )
                .toBe(
                    0.85
                );


                expect(
                    runtime.evolutionStage
                )
                .toBe(
                    "ADVANCED"
                );


                expect(
                    runtime.active
                )
                .toBe(
                    true
                );

            }
        );

    }
);