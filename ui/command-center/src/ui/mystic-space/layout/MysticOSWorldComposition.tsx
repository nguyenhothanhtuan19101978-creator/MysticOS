/**
 * MysticOS World Composition
 *
 * Spatial Runtime Composition Root
 *
 * Layer architecture:
 *
 * 0   Reality 3D Runtime
 * 10  Spatial World
 * 30  Mystic Temple Core
 * 40  Command Intelligence Surface
 *
 * MUST NOT contain:
 * - runtime execution logic
 * - governance decision logic
 * - persistence logic
 */

import type {
    ReactNode
}
from "react";

import {
    MysticOSVisualIdentityComposition
}
from "../identity/MysticOSVisualIdentityComposition";



import {
    MysticCommandSurface
}
from "../command-center/surfaces/MysticCommandSurface";


import {
    MysticOSSpatialRegion
}
from "./MysticOSSpatialRegion";


import {
    TempleShell
}
from "../../temple/components/TempleShell";


import {
    TempleAtmosphere
}
from "../../temple/TempleAtmosphere";


import {
    MysticReality3DRenderer
}
from "../render3d/components/MysticReality3DRenderer";





import {
    RuntimeZone
}
from "../zones/RuntimeZone";


import {
    IntelligenceZone
}
from "../zones/IntelligenceZone";


import {
    GovernanceZone
}
from "../zones/GovernanceZone";


import {
    EvolutionZone
}
from "../zones/EvolutionZone";


import {
    StrategicPlanningZone
}

import {
    FounderZone
}
from "../zones/StrategicPlanningZone";



interface MysticOSWorldCompositionProps {

    realityEnabled?:
        boolean;


    atmosphere?:
        boolean;


    children?:
        ReactNode;

}






export function MysticOSWorldComposition(

    {
        realityEnabled = true,

        atmosphere = true,

        children,

    }:
    MysticOSWorldCompositionProps

) {


    return (

        <div

            className="
                mysticos-world-composition
                relative
                w-full
                h-full
                overflow-hidden
            "

            data-layer="world-composition"

        >



            {
                realityEnabled && (

                    <div

                        className="
                            absolute
                            inset-0
                            z-0
                        "

                        data-layer="reality-runtime"

                    >

                        <MysticReality3DRenderer>

                            {children}

                        </MysticReality3DRenderer>


                    </div>

                )
            }







            <div

                className="
                    absolute
                    inset-0
                    z-10
                "

                data-layer="spatial-world"

            >


                <MysticOSSpatialRegion

                    id="mysticos-world"

                >


                   

                    <RuntimeZone />


                    <IntelligenceZone />


                    <GovernanceZone />


                    <EvolutionZone />


                    <FounderZone />


                    <StrategicPlanningZone />


                </MysticOSSpatialRegion>


            </div>










            <div

                className="
                    absolute
                    inset-0
                    z-20
                    pointer-events-none
                "

                data-layer="visual-identity"

            >

                <MysticOSVisualIdentityComposition />


            </div>


            <div

                className="
                    absolute
                    inset-0
                    z-30
                    pointer-events-auto
                "

                data-layer="temple-core"

            >



                <TempleShell

                    title="MysticOS Temple"

                    state="active"

                >



                    <MysticCommandSurface

                        state={

                            {

                                realityState:
                                    {
                                        status:
                                            "ACTIVE"
                                    },


                                runtimeState:
                                    {
                                        status:
                                            "READY"
                                    },


                                constitutionState:
                                    {
                                        status:
                                            "ALLOWED"
                                    },


                                presence:
                                    {
                                        active:
                                            true
                                    },


                                realityHealth:
                                    {
                                        status:
                                            "HEALTHY"
                                    },


                                commandFeedback:
                                    []

                            }

                        }

                    />





                    {
                        atmosphere && (

                            <TempleAtmosphere />

                        )
                    }



                </TempleShell>



            </div>





        </div>

    );

}

