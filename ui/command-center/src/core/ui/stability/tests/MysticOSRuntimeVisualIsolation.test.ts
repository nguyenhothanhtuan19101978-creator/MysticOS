import {
    describe,
    expect,
    it
} from "vitest";


import {
    MYSTICOS_RUNTIME_VISUAL_ISOLATION
} from "../MysticOSRuntimeVisualIsolation";


describe(
    "MCK-UI-STABILITY-002.2 — Runtime Visual Isolation",
    () => {


        it(
            "keeps Runtime in Core-only mode",
            () => {

                expect(
                    MYSTICOS_RUNTIME_VISUAL_ISOLATION.mode
                ).toBe("CORE_ONLY");

            }
        );


        it(
            "forbids Runtime visual-root injection",
            () => {

                expect(
                    MYSTICOS_RUNTIME_VISUAL_ISOLATION
                        .visualRootInjectionAllowed
                ).toBe(false);

            }
        );


        it(
            "does not assign Runtime to a visual boundary",
            () => {

                expect(
                    MYSTICOS_RUNTIME_VISUAL_ISOLATION
                        .allowedVisualBoundary
                ).toBe("none");

            }
        );


        it(
            "allows Runtime observation",
            () => {

                expect(
                    MYSTICOS_RUNTIME_VISUAL_ISOLATION
                        .runtimeMayObserve
                ).toBe(true);

            }
        );


        it(
            "blocks Runtime visual projection",
            () => {

                expect(
                    MYSTICOS_RUNTIME_VISUAL_ISOLATION
                        .runtimeMayProject
                ).toBe(false);

            }
        );

    }
);
