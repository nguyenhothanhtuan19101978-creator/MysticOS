import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionProposalAdapter
}
from "../StrategicAwarenessEvolutionProposalAdapter";


describe(
    "MCK-126.17 Strategic Awareness Evolution Proposal",
    () => {


        it(
            "should create governed proposal requiring review",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionProposalAdapter();



                const result =
                    adapter.createProposal({

                        executionId:
                            "evolution-execution-001",

                        executionStatus:
                            "PROPOSED",

                        proposalEvidence:
                            [
                                "proposal-evidence"
                            ],

                        evolutionIntent:
                            "strategic-awareness-evolution"

                    });



                expect(
                    result.status
                )
                .toBe(
                    "CREATED"
                );


                expect(
                    result.governanceReviewRequired
                )
                .toBe(true);


            }
        );


    }
);
