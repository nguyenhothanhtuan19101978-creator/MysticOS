/**
 * MCK-CONSCIOUSNESS-127.13
 *
 * Civilization Avatar Presence Test
 */

import {
    describe,
    expect,
    it
}
from "vitest";


import {
    CivilizationAvatarPresence
}
from "../CivilizationAvatarPresence";


describe(
    "Civilization Avatar Presence",
    () => {


        it(
            "should create presence surface",
            () => {


                const result =
                    CivilizationAvatarPresence({

                        presence:
                        {
                            identityId:
                                "thanh-dien",

                            presenceMode:
                                "ACTIVE",

                            intensity:
                                0.8,

                            evolutionStage:
                                "ADVANCED",

                            visible:
                                true
                        }

                    });


                expect(result)
                    .toBeDefined();


            }
        );


    }
);