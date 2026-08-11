import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionExecutionBoundaryAdapter
}
from "../StrategicAwarenessDecisionExecutionBoundaryAdapter";


describe(
    "MCK-126.9 Strategic Awareness Decision Execution Boundary",
    () => {


        it(
            "should execute only authorized decisions",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionExecutionBoundaryAdapter();


                const result =
                    adapter.execute(
                        {

                            decisionId:
                                "authorized-decision-001",


                            authorizationStatus:
                                "AUTHORIZED",


                            executionTarget:
                                "civilization-runtime"

                        }
                    );


                expect(
                    result.status
                )
                .toBe(
                    "EXECUTED"
                );


                expect(
                    result.evidenceCreated
                )
                .toBe(true);


            }
        );


    }
);
