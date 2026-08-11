import { describe, expect, it } from "vitest";


import {
    CivilizationVisualizationAdapter
}
from "../CivilizationVisualizationAdapter";


describe(
    "MCK-CIV-VIS-001.1 Civilization Visualization Contract",
    () => {


        it(
            "should expose civilization state without authority",
            () => {


                const adapter =
                    new CivilizationVisualizationAdapter();


                const state =
                    adapter.projectState();



                expect(
                    state.civilizationId
                )
                .toBe(
                    "mysticos-civilization"
                );


                expect(
                    state.governanceStatus
                )
                .toBe(
                    "PROTECTED"
                );


            }
        );


    }
);
