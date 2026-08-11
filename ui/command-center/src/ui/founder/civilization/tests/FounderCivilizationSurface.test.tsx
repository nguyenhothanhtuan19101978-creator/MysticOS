import { describe, expect, it } from "vitest";


import {
    FounderCivilizationSurface
}
from "../FounderCivilizationSurface";


describe(
    "MCK-CIV-VIS-003.5 Founder Command Center Spatial UI Binding",
    () => {


        it(
            "should bind civilization surface into founder UI",
            () => {


                const surface =
                    FounderCivilizationSurface();



                expect(
                    surface.props["data-testid"]
                )
                .toBe(
                    "founder-civilization-surface"
                );


            }
        );


    }
);
