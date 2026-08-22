/**
 * MysticOS World Composition
 *
 * Spatial Runtime Composition Root
 *
 * Layer architecture:
 *
 * 0   Reality 3D Runtime
 * 10  Spatial World
 * 20  Temple Shell
 * 30  Command Surface
 *
 *
 * MCK-EYE-REPAIR-001
 *
 * Canvas Boundary Isolation Fix
 *
 * Rule:
 *
 * Reality 3D Layer:
 *      ONLY THREE OBJECTS
 *
 * Spatial/UI Layer:
 *      DOM COMPONENTS
 *
 */


import type {
    ReactNode
}
from "react";


import {
    MysticCommandSurface
}
from "../../command-center/surfaces/MysticCommandSurface";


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
    MysticRealityMinimalScene
}
from "../reality-safe/MysticRealityMinimalScene";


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
from "../zones/StrategicPlanningZone";


import {
    FounderZone
}
from "../zones/FounderZone";

import {
    createTempleLivingRuntime
}
from "../../temple/runtime/TempleLivingRuntimeBinding";

interface MysticOSWorldCompositionProps {


    realityEnabled?: boolean;


    atmosphere?: boolean;


    children?: ReactNode;


}



export function MysticOSWorldComposition({


    realityEnabled = true,


    atmosphere = true,


    children


}: MysticOSWorldCompositionProps){

const templeRuntime =
    createTempleLivingRuntime({

        templeIdentity:
            "MysticOS Temple",

        intelligencePresence:
            "ACTIVE",

        operationalState:
            "ACTIVE",

        memoryState:
            "CONNECTED",

        activeRealityEntities:
            [
                "MysticCommandSurface",
                "MysticReality3DRenderer"
            ]

    });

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


            style={{


                position:"relative",


                width:"100vw",


                height:"100vh",


                overflow:"hidden"


            }}


        >



            {
                realityEnabled && (


                    <div


                        className="
                            absolute
                            inset-0
                            z-0
                            pointer-events-none
                        "


                        data-layer="reality-runtime"


                    >



                        {/*
                            IMPORTANT

                            MCK-EYE-REPAIR-001

                            Before:

                            Canvas
                              |
                              children
                              |
                              DOM
                              |
                              CRASH


                            After:

                            Canvas
                              |
                              ONLY THREE OBJECTS

                        */}


                        <MysticReality3DRenderer>
                            <MysticRealityMinimalScene />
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


                    zone="temple"


                >



                    <RuntimeZone />


                    <IntelligenceZone />


                    <GovernanceZone />


                    <EvolutionZone />


                    <FounderZone />


                    <StrategicPlanningZone />



                </MysticOSSpatialRegion>





                {/*
                    DOM SURFACE LAYER

                    This belongs OUTSIDE Canvas.

                    TempleShell
                    CommandSurface
                    SpatialTempleShellSurface

                    are HTML reality interfaces.

                */}


                {children}



            </div>







            <div


                className="
                    absolute
                    inset-0
                    z-20
                    pointer-events-auto
                "


                data-layer="temple-core"



            >




                <TempleShell

    title="MysticOS Temple"

    state="ACTIVE"

    visualState="ACTIVE"

    runtime={templeRuntime}

>




                    <MysticCommandSurface



                        state={{


                            realityState:{


                                status:"ACTIVE"


                            },


                            runtimeState:{


                                status:"READY"


                            },


                            constitutionState:{


                                status:"ALLOWED"


                            },


                            presence:{


                                active:true


                            },


                            realityHealth:{


                                status:"HEALTHY"


                            },


                            commandFeedback:[]



                        }}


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
