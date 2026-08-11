import { describe, expect, it } from "vitest";


import {
    CivilizationWorldCanvas
}
from "../CivilizationWorldCanvas";


describe(
    "MCK-CIV-VIS-003.1 Spatial Renderer Foundation",
    () => {


        it(
            "should initialize civilization spatial canvas",
            () => {


                const canvas =
                    new CivilizationWorldCanvas();



                const result =
                    canvas.initialize();



                expect(
                    result.dimension
                )
                .toBe(
                    "3D"
                );


                expect(
                    result.renderer
                )
                .toBe(
                    "SPATIAL_READY"
                );


            }
        );


    }
);
