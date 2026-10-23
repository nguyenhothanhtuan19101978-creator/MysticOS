import {
    describe,
    expect,
    it
}
from "vitest";


import {
    MysticOSSpatialLayerGovernance
}
from "../MysticOSSpatialLayerGovernance";



describe(
    "MCK-UI-STABILITY-002.5 Spatial Layer Governance",
    ()=>{


        const governance =
            new MysticOSSpatialLayerGovernance();



        it(
            "Reality cannot cover Temple",
            ()=>{

                expect(
                    governance.canLayerCover(
                        "reality",
                        "temple"
                    )
                )
                .toBe(false);

            }
        );



        it(
            "Reality cannot cover Founder",
            ()=>{

                expect(
                    governance.canLayerCover(
                        "reality",
                        "founder"
                    )
                )
                .toBe(false);

            }
        );



        it(
            "Temple is protected",
            ()=>{

                expect(
                    governance.isProtectedLayer(
                        "temple"
                    )
                )
                .toBe(true);

            }
        );



        it(
            "Founder identity is protected",
            ()=>{

                expect(
                    governance.isProtectedLayer(
                        "founder"
                    )
                )
                .toBe(true);

            }
        );



        it(
            "Overlay is the only layer above Temple",
            ()=>{

                expect(
                    governance.canLayerCover(
                        "overlay",
                        "temple"
                    )
                )
                .toBe(true);

            }
        );


    }
);