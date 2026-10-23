import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionAuthorizationAdapter
}
from "../StrategicAwarenessEvolutionAuthorizationAdapter";


describe(
    "MCK-126.14 Strategic Awareness Evolution Authorization Decision",
    () => {


        it(
            "should authorize evolution without activating it",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionAuthorizationAdapter();



                const result =
                    adapter.authorize({

                        reviewId:
                            "evolution-review-001",

                        reviewStatus:
                            "VALID",

                        governanceEvidence:
                            [
                                "review-evidence"
                            ]

                    });



                expect(
                    result.status
                )
                .toBe(
                    "AUTHORIZED"
                );


                expect(
                    result.requiresActivation
                )
                .toBe(true);


            }
        );


    }
);
