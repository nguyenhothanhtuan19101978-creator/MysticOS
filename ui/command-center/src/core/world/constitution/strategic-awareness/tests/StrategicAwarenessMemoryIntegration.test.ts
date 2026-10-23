import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessMemoryAdapter
}
from "../StrategicAwarenessMemoryAdapter";


describe(
    "MCK-126.6.8 Strategic Awareness Memory Integration",
    () => {


        it(
            "should preserve governance evidence in memory",
            () => {


                const adapter =
                    new StrategicAwarenessMemoryAdapter();


                const memory =
                    adapter.store(
                        {

                            memoryId:
                                "memory-strategic-awareness-001",


                            awarenessId:
                                "strategic-awareness-runtime",


                            governanceDecision:
                                "ALLOW",


                            evidence:
                                [
                                    "governance-approved"
                                ],


                            confidence:
                                1,


                            createdAt:
                                new Date().toISOString()

                        }
                    );


                expect(
                    memory.governanceDecision
                )
                .toBe(
                    "ALLOW"
                );


                expect(
                    memory.evidence[0]
                )
                .toBe(
                    "governance-approved"
                );


            }
        );


    }
);
