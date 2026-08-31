import { describe, expect, it } from "vitest";

import {
    FounderCommandIntentBinding,
} from "../FounderCommandIntentBinding";

describe(
    "FounderCommandIntentBinding",
    () => {
        it(
            "binds Founder surface intent into a runtime-neutral command",
            () => {
                const binding =
                    new FounderCommandIntentBinding();

                const bound =
                    binding.bind({
                        intentId: "intent-001",
                        type: "MISSION_UPDATE",
                        target: "FOUNDER_DOMAIN",
                        instruction: "Update Founder mission",
                        createdAt: Date.now(),
                    });

                expect(bound.commandType)
                    .toBe("MISSION_UPDATE");

                expect(bound.payload)
                    .toBe("Update Founder mission");

                expect(bound.source)
                    .toBe("FOUNDER_SURFACE");
            },
        );
    },
);
