import { describe, expect, it } from "vitest";


import {
    CivilizationAuraAdapter
}
from "../CivilizationAuraAdapter";


describe(
    "MCK-CIV-VIS-002.2 Civilization Aura Layer",
    () => {


        it(
            "should project MysticOS civilization aura",
            () => {


                const adapter =
                    new CivilizationAuraAdapter();


                const aura =
                    adapter.project();



                expect(
                    aura.auraId
                )
                .toBe(
                    "mysticos-civilization-aura"
                );


                expect(
                    aura.atmosphere
                )
                .toBe(
                    "HARMONIZED"
                );


                expect(
                    aura.intensity
                )
                .toBe(
                    "MEDIUM"
                );


            }
        );


    }
);
