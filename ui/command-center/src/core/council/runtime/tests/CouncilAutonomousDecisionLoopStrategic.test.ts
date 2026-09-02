import {
    describe,
    it,
    expect,
} from "vitest";


import {
    CouncilAutonomousDecisionLoop,
} from "../CouncilAutonomousDecisionLoop";



describe(
"MCK-COUNCIL-AUTONOMOUS-LOOP-002 Strategic Decision",
() => {


    it(
    "Council should evaluate strategic awareness and remember decision",
    async () => {


        const loop =
            new CouncilAutonomousDecisionLoop();



        const result =
            await loop.execute({

                workId:
                    "decision-001",

                requester:
                    "COUNCIL",

                checkpoint:
                    "MCK-COUNCIL-AUTONOMOUS-LOOP-002",


                question:
                    "Should Council proceed?",


                recommendation:
                    "PROCEED",


                confidence:
                    0.95,


                evidence:
                    [
                        {
                            source:
                            "BICANH"
                        }
                    ]

            });



        expect(
            result.decision
        )
        .toBe(
            "ACCEPT"
        );


        expect(
            result.remembered
        )
        .toBe(
            true
        );


    });


});