import { SpatialRuntimeBridge } from "../SpatialRuntimeBridge";


describe(
    "SpatialRuntimeBridge",
    () => {


        it(
            "should initialize runtime when validation passed",
            () => {


                const bridge =
                    new SpatialRuntimeBridge();


                const result =
                    bridge.initialize({

                        module:
                            "MCK-SPACE-001.5",

                        passed:
                            true,

                        checkedRules:
                            1,

                        timestamp:
                            Date.now()

                    });


                expect(
                    result.success
                )
                .toBe(true);


            }
        );


    }
);