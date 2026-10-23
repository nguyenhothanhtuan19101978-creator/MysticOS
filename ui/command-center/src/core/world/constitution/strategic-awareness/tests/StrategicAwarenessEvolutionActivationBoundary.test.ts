import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionActivationAdapter
}
from "../StrategicAwarenessEvolutionActivationAdapter";


describe(
    "MCK-126.15 Strategic Awareness Evolution Activation Boundary",
    () => {


        it(
            "should activate execution boundary without allowing constitution mutation",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionActivationAdapter();



                const result =
                    adapter.activate({

                        authorizationId:
                            "evolution-authorization-001",

                        authorizationStatus:
                            "AUTHORIZED",

                        activationEvidence:
                            [
                                "activation-evidence"
                            ]

                    });



                expect(
                    result.status
                )
                .toBe(
                    "ACTIVATED"
                );


                expect(
                    result.constitutionMutationAllowed
                )
                .toBe(false);


            }
        );


    }
);
