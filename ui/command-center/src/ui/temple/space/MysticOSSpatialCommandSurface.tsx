import type {
    ReactNode
} from "react";

import type {
    MysticOSSpatialCommandSurfaceContract
} from "./MysticOSSpatialCommandSurfaceContract";

import {
    MysticOSSpatialComposition
} from "./MysticOSSpatialComposition";

import {
    MysticOSLivingSpaceSurface
} from "./MysticOSLivingSpaceSurface";

import {
    TempleEnvironmentSurface
} from "./TempleEnvironmentSurface";

import {
    TempleHarmonySurface
} from "./TempleHarmonySurface";

interface Props {

    surface:
        MysticOSSpatialCommandSurfaceContract;

    children:
        ReactNode;
}

export function MysticOSSpatialCommandSurface({

    surface,

    children

}: Props) {

    if (!surface.composition.active) {

        return null;

    }

    if (!surface.livingSpace.visible) {

        return null;

    }

    return (

        <MysticOSSpatialComposition

            composition={
                surface.composition
            }

        >

            <MysticOSLivingSpaceSurface

                space={
                    surface.livingSpace
                }

            >

                <TempleEnvironmentSurface

                    environment={
                        surface.environment
                    }

                >

                    <TempleHarmonySurface

                        harmony={
                            surface.harmony
                        }

                    >

                        <div

                            data-command-surface-id={
                                surface.id
                            }

                            data-runtime-status={
                                surface.runtime.status
                            }

                            data-runtime-activity={
                                surface.runtime.activity
                            }

                            data-intelligence-id={
                                surface.intelligence.id
                            }

                            data-intelligence-role={
                                surface.intelligence.role
                            }

                            data-governance-state={
                                surface.governance
                            }

                            style={{

                                position:
                                    "relative",

                                width:
                                    "100%",

                                height:
                                    "100%"

                            }}

                        >

                            {children}

                        </div>

                    </TempleHarmonySurface>

                </TempleEnvironmentSurface>

            </MysticOSLivingSpaceSurface>

        </MysticOSSpatialComposition>

    );

}
