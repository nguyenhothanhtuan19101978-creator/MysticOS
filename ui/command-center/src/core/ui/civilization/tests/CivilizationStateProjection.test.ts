import { describe, expect, it } from "vitest";


import {
    CivilizationStateProjectionAdapter
}
from "../CivilizationStateProjectionAdapter";


describe(
    "MCK-CIV-VIS-001.2 Civilization State Projection",
    () => {


        it(
            "should project civilization intelligence state",
            () => {


                const adapter =
                    new CivilizationStateProjectionAdapter();



                const state =
                    adapter.project();



                expect(
                    state.civilizationId
                )
                .toBe(
                    "mysticos-civilization"
                );


                expect(
                    state.governance
                )
                .toBe(
                    "PROTECTED"
                );


                expect(
                    state.evolution
                )
                .toBe(
                    "OBSERVING"
                );


            }
        );


    }
);
