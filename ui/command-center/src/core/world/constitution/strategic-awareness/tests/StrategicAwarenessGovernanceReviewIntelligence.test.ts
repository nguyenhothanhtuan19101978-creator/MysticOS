import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessGovernanceReviewIntelligenceAdapter
}
from "../StrategicAwarenessGovernanceReviewIntelligenceAdapter";


describe(
    "MCK-126.18 Governance Review Intelligence",
    () => {


        it(
            "should generate review intelligence without bypassing council",
            () => {


                const adapter =
                    new StrategicAwarenessGovernanceReviewIntelligenceAdapter();



                const result =
                    adapter.analyzeReview({

                        proposalId:
                            "proposal-001",

                        evidence:
                            [
                                "execution-evidence"
                            ],

                        confidence:
                            0.9,

                        riskLevel:
                            "LOW"

                    });



                expect(
                    result.recommendation
                )
                .toBe(
                    "PROCEED"
                );


                expect(
                    result.requiresCouncilDecision
                )
                .toBe(true);


            }
        );


    }
);
