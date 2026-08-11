import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessConstitutionalEvolutionCandidateAdapter
}
from "../StrategicAwarenessConstitutionalEvolutionCandidateAdapter";


describe(
    "MCK-126.12 Strategic Awareness Constitutional Evolution Candidate",
    () => {


        it(
            "should create evolution candidate without bypassing constitution review",
            () => {


                const adapter =
                    new StrategicAwarenessConstitutionalEvolutionCandidateAdapter();


                const result =
                    adapter.createCandidate({

                        proposalId:
                            "evolution-proposal-001",

                        governanceStatus:
                            "APPROVED",

                        evolutionIntent:
                            "adaptive-runtime-improvement",

                        evidence:
                            [
                                "feedback-evidence"
                            ]

                    });


                expect(
                    result.candidateId
                )
                .toBe(
                    "constitutional-evolution-candidate-001"
                );


                expect(
                    result.status
                )
                .toBe(
                    "CANDIDATE_CREATED"
                );


                expect(
                    result.requiresConstitutionReview
                )
                .toBe(true);


            }
        );


    }
);
