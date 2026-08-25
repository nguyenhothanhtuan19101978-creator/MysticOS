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
    getMysticCommandSurfaceState
}
from "../../command-center/surfaces/MysticCommandSurfaceAdapter";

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
    Reality3DLazySurface
}
from "../runtime/Reality3DLazySurface";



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


                        <Reality3DLazySurface />


                    </div>


                )
            }





<div
    className="
        absolute
        inset-0
        z-0
        pointer-events-auto
    "
    data-layer="reality-runtime"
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

>




                   <MysticCommandSurface

    state={
        getMysticCommandSurfaceState()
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
