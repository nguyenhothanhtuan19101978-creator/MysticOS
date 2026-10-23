import {
    describe,
    expect,
    it,
} from "vitest";

import "../../../commands/handlers/RuntimeCommandHandlers";

import {
    FounderSovereigntyCommandKernel,
} from "../../kernel/FounderSovereigntyCommandKernel";


import {
    FounderRuntimeCommandIntegration,
} from "../FounderRuntimeCommandIntegration";


import {
    runtimeCommandRegistry,
} from "../../../commands/RuntimeCommandRegistry";



describe(
    "FounderRuntimeCommandBusIntegration",
    () => {


        it(
            "dispatches Founder runtime command into MysticOS runtime boundary",
            async () => {


                const kernel =
                    new FounderSovereigntyCommandKernel();


                const integration =
                    new FounderRuntimeCommandIntegration();



                const decision =
                    kernel.execute({

                        command:
                            "REFRESH_RUNTIME",

                        domain:
                            "RUNTIME",

                        founderAuthorized:
                            true,

                        timestamp:
                            Date.now(),

                    });



                const packet =
                    integration.process(
                        decision
                    );



                expect(
                    packet.source
                )
                .toBe(
                    "FOUNDER"
                );


                expect(
                    packet.command
                )
                .toBe(
                    "REFRESH_RUNTIME"
                );


                expect(
                    packet.authority
                )
                .toBe(
                    "FOUNDER"
                );



                expect(
                    runtimeCommandRegistry.has(
                        "REFRESH_RUNTIME"
                    )
                )
                .toBe(
                    true
                );

            }
        );


    }
);