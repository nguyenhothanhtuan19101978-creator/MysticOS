/**
 * MysticOS World Composition
 *
 * Spatial Runtime Composition Root
 *
 * MCK-EYE-REPAIR-003
 *
 * Composition ownership:
 *
 * Z0  Reality 3D Runtime
 *     -> Reality3DLazySurface
 *     -> Canvas owns pointer / camera input
 *
 * Z10 Spatial World
 *     -> composition boundary only
 *     -> no permanent visual cards
 *
 * Z20 Temple
 *     -> owned by SpatialTempleShellSurface
 *     -> injected from MysticOSSpatialCompositionRoot
 *
 * Command Surface
 *     -> owned by SpatialTempleShellSurface
 *
 * IMPORTANT:
 *
 * MysticOSWorldComposition MUST NOT render another TempleShell.
 *
 * Otherwise:
 *
 * SpatialCompositionRoot
 *     -> SpatialTempleShellSurface
 *          -> TempleShell
 *
 * AND
 *
 * MysticOSWorldComposition
 *     -> TempleShell
 *
 * would create duplicate Temple / Command composition.
 *
 * Pointer architecture remains unchanged:
 *
 * Reality wrapper:
 *     pointerEvents: none
 *
 * Spatial world:
 *     pointerEvents: none
 *
 * Actual interactive descendants:
 *     explicitly opt in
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


            {/*
             * =========================================================
             * Z0 — REALITY 3D
             * =========================================================
             *
             * KEEP UNCHANGED.
             *
             * This wrapper is transparent to pointer hit-testing.
             *
             * Canvas inside Reality3DLazySurface owns:
             *
             *   pointer
             *   drag
             *   camera
             *   orbit
             */}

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



            {/*
             * =========================================================
             * Z10 — SPATIAL WORLD
             * =========================================================
             *
             * Intentionally empty.
             *
             * No RuntimeZone
             * No IntelligenceZone
             * No GovernanceZone
             * No EvolutionZone
             * No FounderZone
             * No StrategicPlanningZone
             *
             * Those components remain in the source tree.
             *
             * They are simply not mounted into this fullscreen
             * composition.
             *
             * This keeps the Reality viewport visually clean.
             */}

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

                    {/*
                     * Spatial composition injection point.
                     *
                     * MysticOSSpatialCompositionRoot supplies:
                     *
                     * TempleRealSurfaceActivation
                     *     -> SpatialTempleShellSurface
                     *
                     * That is the SINGLE owner of the Temple surface.
                     */}

                    {children}

                </MysticOSSpatialRegion>

            </div>



            {/*
             * =========================================================
             * NO Z20 TEMPLE HERE
             * =========================================================
             *
             * IMPORTANT:
             *
             * TempleShell is intentionally NOT rendered here.
             *
             * Temple ownership belongs to:
             *
             * MysticOSSpatialCompositionRoot
             *     -> SpatialTempleShellSurface
             *
             * This prevents duplicate:
             *
             *   TempleShell
             *   MysticCommandSurface
             *
             * composition.
             *
             * The existing pointer/camera pipeline is therefore left
             * untouched.
             */}


        </div>

    );

}