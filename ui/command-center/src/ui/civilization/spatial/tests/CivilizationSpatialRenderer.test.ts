import { describe, expect, it } from "vitest";

import {
    CivilizationWorldCanvas
}
from "../CivilizationWorldCanvas";


describe(
    "MCK-CIV-VIS-003.1 Spatial Renderer Foundation",
    () => {


        it(
            "should expose civilization spatial canvas component",
            () => {


                const result =
                    CivilizationWorldCanvas(
                        {
                            mode:
                                "3D"
                        }
                    );


                expect(
                    result.props["data-mode"]
                )
                .toBe(
                    "3D"
                );


                expect(
                    result.props["data-testid"]
                )
                .toBe(
                    "civilization-world-canvas"
                );


            }
        );


    }
);