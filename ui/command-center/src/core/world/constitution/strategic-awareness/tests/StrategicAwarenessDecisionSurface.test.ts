import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionSurfaceAdapter
}
from "../StrategicAwarenessDecisionSurfaceAdapter";


describe(
    "MCK-126.6.6.6 Strategic Awareness Decision Intelligence Surface",
    () => {


        it(
            "should expose intelligence without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionSurfaceAdapter();


                const surface =
                    adapter.project(
                        {
                            awarenessId:
                                "strategic-awareness-runtime",

                            confidence:
                                0,

                            signals:
                                [],

                            riskAssessment:
                                "LOW",

                            opportunityAssessment:
                                "NONE",

                            evidence:
                                []
                        }
                    );


                expect(
                    surface.surfaceId
                )
                .toBe(
                    "strategic-awareness-decision-surface"
                );


                expect(
                    surface.governanceRequired
                )
                .toBe(true);


            }
        );


    }
);

