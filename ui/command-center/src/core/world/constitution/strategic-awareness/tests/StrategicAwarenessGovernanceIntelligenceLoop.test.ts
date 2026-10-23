import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessGovernanceFeedbackAdapter
}
from "../StrategicAwarenessGovernanceFeedbackAdapter";


describe(
    "MCK-126.6.7 Strategic Awareness Governance Intelligence Loop",
    () => {


        it(
            "should record governance feedback without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessGovernanceFeedbackAdapter();


                const evolution =
                    adapter.recordGovernanceFeedback(
                        {

                            awarenessId:
                                "strategic-awareness-runtime",


                            governanceDecision:
                                "REVIEW",


                            evidence:
                                [
                                    "governance-feedback"
                                ],


                            confidenceDelta:
                                0,


                            evolutionTimestamp:
                                new Date().toISOString()

                        }
                    );


                expect(
                    evolution.governanceDecision
                )
                .toBe(
                    "REVIEW"
                );


                expect(
                    evolution.evidence.length
                )
                .toBe(1);


            }
        );


    }
);
