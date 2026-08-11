import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessCouncilDecisionIntelligenceAdapter
}
from "../StrategicAwarenessCouncilDecisionIntelligenceAdapter";


describe(
    "MCK-126.19 Council Decision Intelligence",
    () => {


        it(
            "should provide decision intelligence without bypassing council authority",
            () => {


                const adapter =
                    new StrategicAwarenessCouncilDecisionIntelligenceAdapter();



                const result =
                    adapter.analyzeDecision({

                        reviewId:
                            "review-001",

                        recommendation:
                            "PROCEED",

                        evidence:
                            [
                                "governance-review-evidence"
                            ],

                        confidence:
                            0.9

                    });



                expect(
                    result.decisionRecommendation
                )
                .toBe(
                    "ACCEPT"
                );


                expect(
                    result.requiresCouncilAuthority
                )
                .toBe(true);


            }
        );


    }
);
