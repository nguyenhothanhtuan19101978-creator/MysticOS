import { describe, expect, it } from "vitest";

import {
    CivilizationWorldCanvas
}
from "../CivilizationWorldCanvas";


describe(
    "MCK-CIV-VIS-003.2 Civilization World Canvas React Mount",
    () => {

        it(
            "should expose civilization spatial canvas",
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

            }
        );

    }
);