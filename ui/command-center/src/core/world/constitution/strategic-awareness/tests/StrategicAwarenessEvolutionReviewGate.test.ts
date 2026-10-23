import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionReviewGateAdapter
}
from "../StrategicAwarenessEvolutionReviewGateAdapter";


describe(
    "MCK-126.13 Strategic Awareness Evolution Review Gate",
    () => {


        it(
            "should validate candidate without activating evolution",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionReviewGateAdapter();


                const result =
                    adapter.review({

                        candidateId:
                            "constitutional-evolution-candidate-001",

                        evidence:
                            [
                                "governance-evidence"
                            ],

                        governanceStatus:
                            "APPROVED"

                    });


                expect(
                    result.reviewStatus
                )
                .toBe(
                    "VALID"
                );


                expect(
                    result.authorizationRequired
                )
                .toBe(true);


            }
        );


    }
);
