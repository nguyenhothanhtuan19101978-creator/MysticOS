import {
    describe,
    it,
    expect
} from "vitest";


import {
    OperationalAdaptiveProposalGovernanceDecisionEngine
} from "../engine/OperationalAdaptiveProposalGovernanceDecisionEngine";



describe(

    "MCK-OPERATION-005.6 Operational Adaptive Proposal Governance Decision Layer",

    () => {



        it(

            "allows high-confidence adaptive proposal",

            () => {



                const engine =
                    new OperationalAdaptiveProposalGovernanceDecisionEngine();



                const result =
                    engine.evaluate({


                        proposalId:
                            "MST-02-ADAPTIVE-PROPOSAL-001",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "PATTERN_REINFORCEMENT",


                        proposedChange:
                            "Reinforce the observed operational route pattern",


                        confidence:
                            0.95,


                        reason:
                            "Trusted operational knowledge reinforced",


                        status:
                            "PROPOSED"


                    });



                expect(result.decision)
                    .toBe("ALLOW");



                expect(result.routeId)
                    .toBe("MST-02");



                expect(result.executionAuthorized)
                    .toBe(false);


            }

        );



        it(

            "requires review for medium-confidence proposal",

            () => {



                const engine =
                    new OperationalAdaptiveProposalGovernanceDecisionEngine();



                const result =
                    engine.evaluate({


                        proposalId:
                            "MST-02-ADAPTIVE-PROPOSAL-002",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "KNOWLEDGE_UPDATE",


                        proposedChange:
                            "Update operational knowledge for the route",


                        confidence:
                            0.80,


                        reason:
                            "Operational knowledge can be improved",


                        status:
                            "PROPOSED"


                    });



                expect(result.decision)
                    .toBe("REVIEW");



                expect(result.executionAuthorized)
                    .toBe(false);


            }

        );



        it(

            "reviews insufficient adaptive proposal",

            () => {



                const engine =
                    new OperationalAdaptiveProposalGovernanceDecisionEngine();



                const result =
                    engine.evaluate({


                        proposalId:
                            "MST-02-ADAPTIVE-PROPOSAL-003",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "INSUFFICIENT_SIGNAL",


                        proposedChange:
                            "No operational change proposed",


                        confidence:
                            0.40,


                        reason:
                            "Insufficient operational knowledge",


                        status:
                            "REVIEW_REQUIRED"


                    });



                expect(result.decision)
                    .toBe("REVIEW");



                expect(result.executionAuthorized)
                    .toBe(false);


            }

        );


    }

);
