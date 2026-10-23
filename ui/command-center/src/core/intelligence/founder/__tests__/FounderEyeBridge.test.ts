import {
    describe,
    it,
    expect,
} from "vitest";

import {
    FounderEyeBridge,
} from "../FounderEyeBridge";


describe(
"MCK-EYE-INTELLIGENCE-003.2 — Founder Intelligence Bridge",
()=>{


    it(
    "converts intelligence evidence into founder signal",
    ()=>{

        const bridge =
            new FounderEyeBridge();


        const signal =
            bridge.createSignal({
                category:
                    "MIGRATION",

                title:
                    "TempleShell Extraction",

                summary:
                    "Safe component extraction recommended",

                confidence:
                    0.94,

                impact:
                    "LOW",

                evidence:[
                    "JSX dependency graph",
                    "Migration simulation passed"
                ],

                recommendedAction:
                    "Approve migration"
            });


        expect(
            signal.category
        )
        .toBe(
            "MIGRATION"
        );


        expect(
            signal.confidence
        )
        .toBe(
            0.94
        );


    });


});