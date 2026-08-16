import { describe, expect, it } from "vitest";

import {
    MYSTICOS_FOUNDER_TEMPLE_PRIORITY
} from "../MysticOSFounderTemplePriority";


describe(
    "MCK-UI-STABILITY-002.3 — Founder & Temple Visual Priority Boundary",
    () => {

        it("keeps Founder visible", () => {

            expect(
                MYSTICOS_FOUNDER_TEMPLE_PRIORITY.founderVisible
            ).toBe(true);

        });


        it("keeps Temple visible", () => {

            expect(
                MYSTICOS_FOUNDER_TEMPLE_PRIORITY.templeVisible
            ).toBe(true);

        });


        it("keeps runtime surfaces disabled", () => {

            expect(
                MYSTICOS_FOUNDER_TEMPLE_PRIORITY.runtimeSurfacesVisible
            ).toBe(false);

        });


        it("places Temple above Founder", () => {

            expect(
                MYSTICOS_FOUNDER_TEMPLE_PRIORITY.templeZIndex
            ).toBeGreaterThan(
                MYSTICOS_FOUNDER_TEMPLE_PRIORITY.founderZIndex
            );

        });


        it("keeps Reality behind visual surfaces", () => {

            expect(
                MYSTICOS_FOUNDER_TEMPLE_PRIORITY.realityZIndex
            ).toBeLessThan(
                MYSTICOS_FOUNDER_TEMPLE_PRIORITY.founderZIndex
            );

        });

    }
);
