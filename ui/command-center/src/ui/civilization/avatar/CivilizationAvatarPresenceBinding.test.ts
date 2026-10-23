/**
 * MCK-CONSCIOUSNESS-127.13
 *
 * Civilization Avatar Presence Binding Test
 */

import {
    describe,
    expect,
    it
} from "vitest";


import {
    bindCivilizationAvatarPresence
} from "./CivilizationAvatarPresenceBinding";


describe(
    "Civilization Avatar Presence Binding",
    () => {

        it(
            "should convert runtime state into UI binding",
            () => {


                const result =
                    bindCivilizationAvatarPresence({

                        identityId:
                            "thanh-dien",

                        presenceMode:
                            "active",

                        intensity:
                            1,

                        evolutionStage:
                            "living-awareness",

                        active:
                            true

                    });


                expect(result.visible)
                    .toBe(true);


                expect(result.identityId)
                    .toBe(
                        "thanh-dien"
                    );

            }
        );

    }
);