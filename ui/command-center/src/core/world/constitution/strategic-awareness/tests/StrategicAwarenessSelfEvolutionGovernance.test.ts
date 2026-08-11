import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessSelfEvolutionGovernanceAdapter
}
from "../StrategicAwarenessSelfEvolutionGovernanceAdapter";


describe(
    "MCK-126.11 Strategic Awareness Self Evolution Governance",
    () => {


        it(
            "should evaluate evolution proposal without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessSelfEvolutionGovernanceAdapter();


                const result =
                    adapter.evaluate(
                        {

                            feedbackId:
                                "feedback-001",


                            learningSignal:
                                "runtime-learning-pattern",


                            confidence:
                                0.9

                        }
                    );


                expect(
                    result.proposalId
                )
                .toBe(
                    "evolution-proposal-001"
                );


                expect(
                    result.approvalStatus
                )
                .toBe(
                    "APPROVED"
                );


                expect(
                    result.governanceRequired
                )
                .toBe(true);


            }
        );


    }
);
