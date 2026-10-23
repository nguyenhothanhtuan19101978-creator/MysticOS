import {
    describe,
    expect,
    it
} from "vitest";


import {
    MysticOSVisualBoundaryRuntime
} from "../MysticOSVisualBoundaryRuntime";


describe(
    "MCK-UI-STABILITY-002.4",
    () => {

        it(
            "keeps reality below runtime",
            () => {

                expect(
                    MysticOSVisualBoundaryRuntime.canOverlay(
                        "reality",
                        "runtime"
                    )
                ).toBe(false);

            }
        );


        it(
            "keeps runtime below founder",
            () => {

                expect(
                    MysticOSVisualBoundaryRuntime.canOverlay(
                        "runtime",
                        "founder"
                    )
                ).toBe(false);

            }
        );


        it(
            "keeps runtime below temple",
            () => {

                expect(
                    MysticOSVisualBoundaryRuntime.canOverlay(
                        "runtime",
                        "temple"
                    )
                ).toBe(false);

            }
        );


        it(
            "keeps founder below temple",
            () => {

                expect(
                    MysticOSVisualBoundaryRuntime.canOverlay(
                        "founder",
                        "temple"
                    )
                ).toBe(false);

            }
        );


        it(
            "temple has highest visual priority",
            () => {

                expect(
                    MysticOSVisualBoundaryRuntime
                        .getRule("temple")
                        .zIndex
                ).toBeGreaterThan(
                    MysticOSVisualBoundaryRuntime
                        .getRule("founder")
                        .zIndex
                );

            }
        );

    }
);
