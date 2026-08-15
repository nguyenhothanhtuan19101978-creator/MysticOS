import {
    describe,
    it,
    expect
} from "vitest";


import {
    OperationalAdaptiveProposalIntelligenceEngine
} from "../engine/OperationalAdaptiveProposalIntelligenceEngine";



describe(

    "MCK-OPERATION-005.5 Operational Adaptive Proposal Intelligence Layer",

    () => {



        it(

            "generate proposal from adaptive insight",

            () => {



                const engine =
                    new OperationalAdaptiveProposalIntelligenceEngine();



                const result =
                    engine.propose({


                        adaptiveId:
                            "MST-02-ADAPTIVE-001",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "PATTERN_REINFORCEMENT",


                        confidence:
                            0.95,


                        reason:
                            "Trusted operational knowledge reinforced"


                    });



                expect(result.routeId)
                    .toBe("MST-02");



                expect(result.adaptationType)
                    .toBe(
                        "PATTERN_REINFORCEMENT"
                    );



                expect(result.status)
                    .toBe(
                        "PROPOSED"
                    );



                expect(result.proposedChange)
                    .toContain(
                        "Reinforce"
                    );


            }

        );



        it(

            "does not execute operational change",

            () => {



                const engine =
                    new OperationalAdaptiveProposalIntelligenceEngine();



                const result =
                    engine.propose({


                        adaptiveId:
                            "MST-02-ADAPTIVE-002",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "INSUFFICIENT_SIGNAL",


                        confidence:
                            0.40,


                        reason:
                            "Insufficient operational knowledge"


                    });



                expect(result.status)
                    .toBe(
                        "REVIEW_REQUIRED"
                    );



                expect(result.proposedChange)
                    .toBe(
                        "No operational change proposed"
                    );


            }

        );


    }

);
