import { describe, expect, it } from "vitest";

import {
    MysticTempleExperience
}
from "../MysticTempleExperience";


describe(
    "MCK-CIV-VIS-004 Mystic Temple Spatial Experience",
    () => {


        it(
            "should compose MysticOS temple experience",
            () => {


                const temple =
                    MysticTempleExperience();



                expect(
                    temple.props["data-testid"]
                )
                .toBe(
                    "mystic-temple-experience"
                );


            }
        );


    }
);
