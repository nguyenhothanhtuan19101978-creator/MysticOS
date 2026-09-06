import { describe, expect, it } from "vitest";

import {
    DefaultDenyFounderCredentialSource,
} from "./FounderCredentialSource";

describe(
    "FounderCredentialSource",
    () => {

        it(
            "denies when no trusted Founder credential source is configured",
            async () => {

                const source =
                    new DefaultDenyFounderCredentialSource();

                const credential =
                    await source.load();

                expect(credential).toBeNull();

            },
        );

    },
);