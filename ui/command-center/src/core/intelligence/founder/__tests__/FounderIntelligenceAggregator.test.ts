import {
    describe,
    expect,
    it,
} from "vitest";

import {
    FounderIntelligenceAggregator,
} from "../FounderIntelligenceAggregator";

import {
    FounderEyeBridge,
} from "../FounderEyeBridge";


describe(
"MCK-EYE-INTELLIGENCE-003.3 — Founder Intelligence Aggregation Engine",
()=>{


    it(
    "aggregates intelligence signals into founder report",
    ()=>{


        const bridge =
            new FounderEyeBridge();


        const aggregator =
            new FounderIntelligenceAggregator();



        const signals =
            bridge.collect([
                {
                    category:"MIGRATION",

                    title:
                    "Component extraction opportunity",


                    summary:
                    "Component can be extracted into reusable surface",


                    confidence:
                    0.85,


                    impact:
                    "MEDIUM",


                    evidence:[
                        "duplicate JSX structure",
                        "shared UI responsibility"
                    ],


                    recommendedAction:
                    "extract shared component"
                }
            ]);



        const report =
            aggregator.aggregate(
                signals
            );



        expect(report)
            .toBeDefined();



        expect(report.signals.length)
            .toBeGreaterThan(0);


    });


});