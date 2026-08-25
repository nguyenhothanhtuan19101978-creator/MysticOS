/**
 * MysticOS World Composition
 *
 * Spatial Runtime Composition Root
 *
 * Layer architecture:
 *
 * Z0
 *   Reality 3D Runtime
 *   -> Canvas
 *   -> OrbitControls
 *   -> Camera
 *
 * Z10
 *   Spatial World
 *   -> visual spatial zones
 *   -> injected spatial surfaces
 *
 * IMPORTANT
 *
 * TempleShell / MysticCommandSurface are NOT rendered here.
 *
 * They are owned by:
 *
 * MysticOSSpatialCompositionRoot
 *        ↓
 * SpatialTempleShellSurface
 *
 * This prevents duplicate Temple / Command compositions.
 *
 *
 * MCK-EYE-REPAIR-001
 *
 * Reality pointer control is intentionally left untouched.
 */

import type {
    ReactNode
} from "react";


import {
    MysticOSSpatialRegion
} from "./MysticOSSpatialRegion";


import {
    Reality3DLazySurface
} from "../runtime/Reality3DLazySurface";


import {
    RuntimeZone
} from "../zones/RuntimeZone";


import {
    IntelligenceZone
} from "../zones/IntelligenceZone";


import {
    GovernanceZone
} from "../zones/GovernanceZone";


import {
    EvolutionZone
} from "../zones/EvolutionZone";


import {
    StrategicPlanningZone
} from "../zones/StrategicPlanningZone";


import {
    FounderZone
} from "../zones/FounderZone";



interface MysticOSWorldCompositionProps {

    realityEnabled?: boolean;

    atmosphere?: boolean;

    children?: ReactNode;

}



export function MysticOSWorldComposition({

    realityEnabled = true,

    atmosphere: _atmosphere = true,

    children

}: MysticOSWorldCompositionProps) {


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

                position: "relative",

                width: "100vw",

                height: "100vh",

                overflow: "hidden",

                isolation: "isolate"

            }}

        >


            {/* =====================================================
             * Z0 — REALITY 3D
             *
             * DO NOT CHANGE POINTER ARCHITECTURE HERE.
             *
             * Reality3DLazySurface
             *      ↓
             * MysticReality3DRenderer
             *      ↓
             * Canvas
             *      ↓
             * OrbitControls
             *      ↓
             * Camera
             * ===================================================== */}

            {
                realityEnabled && (

                    <div

                        className="
                            absolute
                            inset-0
                        "

                        data-layer="reality-runtime"

                        style={{

                            position: "absolute",

                            inset: 0,

                            width: "100%",

                            height: "100%",

                            zIndex: 0,

                            pointerEvents: "none"

                        }}

                    >

                        <Reality3DLazySurface />

                    </div>

                )
            }



            {/* =====================================================
             * Z10 — SPATIAL WORLD
             *
             * Visual spatial zones are pointer-transparent.
             *
             * Real interactive surfaces are injected through
             * children and explicitly opt into pointer interaction.
             * ===================================================== */}

            <div

                className="
                    absolute
                    inset-0
                "

                data-layer="spatial-world"

                style={{

                    position: "absolute",

                    inset: 0,

                    width: "100%",

                    height: "100%",

                    zIndex: 10,

                    pointerEvents: "none",

                    overflow: "visible"

                }}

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

                    Spatial interactive surfaces.

                    Example:

                    SpatialTempleShellSurface

                    These descendants may explicitly use:

                    pointerEvents: "auto"

                    while the fullscreen spatial layer remains:

                    pointerEvents: "none"

                */}

                {children}

            </div>


        </div>

    );

}