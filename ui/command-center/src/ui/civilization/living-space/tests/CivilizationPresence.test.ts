import { describe, expect, it } from "vitest";


import {
    CivilizationPresenceAdapter
}
from "../CivilizationPresenceAdapter";


describe(
    "MCK-CIV-VIS-002.1 Civilization Presence Foundation",
    () => {


        it(
            "should project MysticOS civilization presence",
            () => {


                const adapter =
                    new CivilizationPresenceAdapter();


                const presence =
                    adapter.project();



                expect(
                    presence.identity
                )
                .toBe(
                    "MysticOS Civilization"
                );


                expect(
                    presence.presence
                )
                .toBe(
                    "ACTIVE"
                );


                expect(
                    presence.observation
                )
                .toBe(
                    "FOUNDER_VISIBLE"
                );


            }
        );


    }
);
