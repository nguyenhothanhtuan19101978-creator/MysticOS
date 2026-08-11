import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionEvidenceLedgerAdapter
}
from "../StrategicAwarenessDecisionEvidenceLedgerAdapter";


describe(
    "MCK-126.20 Decision Evidence Ledger",
    () => {


        it(
            "should record constitutional decision evidence without becoming authority",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionEvidenceLedgerAdapter();


                const ledger =
                    adapter.recordEvidence(

                        "council-decision-001",

                        [
                            "review-evidence",
                            "decision-intelligence"
                        ]

                    );



                expect(
                    ledger.decisionId
                )
                .toBe(
                    "council-decision-001"
                );


                expect(
                    ledger.evidence.length
                )
                .toBe(2);



            }
        );


    }
);
