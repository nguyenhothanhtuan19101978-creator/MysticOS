import {
    describe,
    expect,
    it
} from "vitest";

import {
    MYSTICOS_VISUAL_BOUNDARY
} from "../MysticOSVisualBoundary";


describe(
    "MCK-UI-STABILITY-002 — Visual Boundary Contract",
    () => {

        it(
            "allows Founder and Temple surfaces",
            () => {

                expect(
                    MYSTICOS_VISUAL_BOUNDARY.allowedSurfaces
                ).toEqual([
                    "founder",
                    "temple"
                ]);

            }
        );


        it(
            "isolates Runtime and secondary surfaces",
            () => {

                expect(
                    MYSTICOS_VISUAL_BOUNDARY.isolatedSurfaces
                ).toEqual([
                    "runtime",
                    "intelligence",
                    "governance",
                    "evolution",
                    "strategic-planning",
                    "reality-3d"
                ]);

            }
        );


        it(
            "forbids runtime visual injection",
            () => {

                expect(
                    MYSTICOS_VISUAL_BOUNDARY
                        .runtimeVisualInjectionAllowed
                ).toBe(false);

            }
        );


        it(
            "forbids reality visual injection",
            () => {

                expect(
                    MYSTICOS_VISUAL_BOUNDARY
                        .realityVisualInjectionAllowed
                ).toBe(false);

            }
        );

    }
);