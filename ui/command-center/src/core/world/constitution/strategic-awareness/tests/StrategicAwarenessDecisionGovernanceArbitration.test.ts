import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionGovernanceArbitrationAdapter
}
from "../StrategicAwarenessDecisionGovernanceArbitrationAdapter";


describe(
    "MCK-126.8 Strategic Awareness Decision Governance Arbitration",
    () => {


        it(
            "should authorize only through governance arbitration",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionGovernanceArbitrationAdapter();


                const result =
                    adapter.arbitrate(
                        {

                            insightId:
                                "reasoning-insight-001",


                            confidence:
                                0.9,


                            evidence:
                                [
                                    "validated-memory-evidence"
                                ]

                        }
                    );


                expect(
                    result.decisionStatus
                )
                .toBe(
                    "ALLOW"
                );


                expect(
                    result.governanceChecked
                )
                .toBe(true);


            }
        );


    }
);
