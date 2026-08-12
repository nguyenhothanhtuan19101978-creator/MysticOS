/**
 * MCK-CONSCIOUSNESS-127.1
 *
 * ThanhDien Presence Surface Binding Test
 *
 * Responsibility:
 * Validates presence state binding contract.
 *
 * Governance:
 *
 * - Test observation only
 * - No identity mutation
 * - No runtime ownership
 */


import {
    describe,
    expect,
    it
} from "vitest";


import {
    bindThanhDienPresenceVisual
} from "../adapters/ThanhDienPresenceVisualAdapter";


import type {
    ThanhDienPresenceState
} from "../ThanhDienPresenceState";


describe(
    "ThanhDien Presence Surface Binding",
    () => {


        it(
            "should bind presence state into visual surface model",
            () => {


                const state:
                    ThanhDienPresenceState =
                {

                    identityId:
                        "thanh-dien",


                    presenceMode:
                        "ACTIVE",


                    intensity:
                        0.85,


                    evolutionStage:
                        "ADVANCED",


                    contextSignals:
                        [
                            "civilization-awareness"
                        ],


                    evidenceReferences:
                        [
                            "presence-evidence-001"
                        ],


                    surfaceBindable:
                        true,


                    createdAt:
                        new Date().toISOString()

                };


                const binding =
                    bindThanhDienPresenceVisual(
                        state
                    );


                expect(
                    binding.identityId
                )
                .toBe(
                    "thanh-dien"
                );


                expect(
                    binding.presenceMode
                )
                .toBe(
                    "ACTIVE"
                );


                expect(
                    binding.intensity
                )
                .toBe(
                    0.85
                );


                expect(
                    binding.evolutionStage
                )
                .toBe(
                    "ADVANCED"
                );


                expect(
                    binding.active
                )
                .toBe(
                    true
                );


                expect(
                    binding.evidenceReferences
                )
                .toContain(
                    "visual-presence-binding"
                );

            }
        );

    }
);