import { describe, expect, it } from "vitest";


import {
    CivilizationAuraLightingAdapter
}
from "../CivilizationAuraLightingAdapter";


describe(
    "MCK-CIV-VIS-003.4 Aura Lighting Integration",
    () => {


        it(
            "should activate civilization aura lighting",
            () => {


                const adapter =
                    new CivilizationAuraLightingAdapter();



                const lighting =
                    adapter.activate();



                expect(
                    lighting.lightingId
                )
                .toBe(
                    "mysticos-civilization-aura-light"
                );


                expect(
                    lighting.status
                )
                .toBe(
                    "ACTIVE"
                );


                expect(
                    lighting.atmosphere
                )
                .toBe(
                    "HARMONIZED_GOLDEN_AMBIENCE"
                );


            }
        );


    }
);
