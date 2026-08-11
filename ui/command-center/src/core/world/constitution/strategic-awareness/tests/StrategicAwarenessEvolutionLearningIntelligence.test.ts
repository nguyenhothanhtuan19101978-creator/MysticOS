import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionLearningAdapter
}
from "../StrategicAwarenessEvolutionLearningAdapter";


describe(
    "MCK-126.23 Evolution Learning Intelligence",
    () => {


        it(
            "should generate learning insights without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionLearningAdapter();



                const result =
                    adapter.analyzeLearning({

                        memoryId:
                            "memory-001",


                        learningSignals:
                            [
                                "evolution-memory"
                            ],


                        governancePatterns:
                            [
                                "governance-pattern"
                            ]

                    });



                expect(
                    result.insights.length
                )
                .toBe(2);


                expect(
                    result.requiresGovernanceReview
                )
                .toBe(true);


            }
        );


    }
);
