import { describe, expect, it } from "vitest";


import {
    MysticOSCivCommandCenterBinding
}
from "../MysticOSCivCommandCenterBinding";


describe(
    "MCK-CIV-VIS-001.5 Command Center Binding",
    () => {


        it(
            "should bind civilization observatory into founder command center",
            () => {


                const binding =
                    new MysticOSCivCommandCenterBinding();


                const surface =
                    binding.bind();



                expect(
                    surface.surfaceId
                )
                .toBe(
                    "founder-civilization-observatory"
                );


                expect(
                    surface.observationMode
                )
                .toBe(
                    "FOUNDER_OBSERVATION"
                );


                expect(
                    surface.civilizationModule
                )
                .toBe(
                    "MysticOS Civilization Visualization"
                );


            }
        );


    }
);
