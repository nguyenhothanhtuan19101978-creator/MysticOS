import type {
    ReactNode
} from "react";


import type {
    MysticOSSpatialCommandSurfaceContract
} from "./MysticOSSpatialCommandSurfaceContract";


import type {
    MysticOSSpatialInteractionContext
} from "./MysticOSSpatialInteractionAdapter";


import type {
    MysticOSInteractionResponseContract
} from "../contracts/MysticOSInteractionResponseContract";


import type {
    MysticOSSpatialAwarenessContract
} from "../contracts/MysticOSSpatialAwarenessContract";


import {
    MysticOSSpatialComposition
} from "./MysticOSSpatialComposition";


import {
    MysticOSLivingSpaceSurface
} from "./MysticOSLivingSpaceSurface";


import {
    MysticOSSpatialRealityCore
} from "./MysticOSSpatialRealityCore";


import {
    TempleEnvironmentSurface
} from "./TempleEnvironmentSurface";


import {
    TempleHarmonySurface
} from "./TempleHarmonySurface";



interface Props {

    surface:
        MysticOSSpatialCommandSurfaceContract;


    interaction?:
        MysticOSSpatialInteractionContext;


    response?:
        MysticOSInteractionResponseContract;


    awareness?:
        MysticOSSpatialAwarenessContract;


    children:
        ReactNode;

}



export function MysticOSSpatialCommandSurface({

    surface,

    interaction,

    response,

    awareness,

    children

}: Props) {


    if (!surface.composition.active) {

        return null;

    }


    if (!surface.livingSpace.visible) {

        return null;

    }



    const runtimeRooms =

        surface.runtime

            .map(

                state =>

                    state.roomId

            )

            .join(",");



    const intelligenceRooms =

        surface.intelligence

            .map(

                room =>

                    room.roomId

            )

            .join(",");



    const governanceState =

        JSON.stringify(

            surface.governance

        );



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


                        <MysticOSSpatialRealityCore>


                            <div


                                data-command-surface-id={
                                    surface.id
                                }


                                data-runtime-rooms={
                                    runtimeRooms
                                }


                                data-intelligence-rooms={
                                    intelligenceRooms
                                }


                                data-governance-state={
                                    governanceState
                                }


                                data-interaction-intent={
                                    interaction?.intent
                                }


                                data-interaction-active={
                                    interaction?.active
                                }


                                data-interaction-timestamp={
                                    interaction?.timestamp
                                }


                                data-response-type={
                                    response?.type
                                }


                                data-response-active={
                                    response?.active
                                }


                                data-response-message={
                                    response?.message
                                }


                                data-awareness-level={
                                    awareness?.level
                                }


                                data-awareness-focused={
                                    awareness?.focused
                                }


                                data-awareness-active={
                                    awareness?.interactionActive
                                }


                                data-awareness-message={
                                    awareness?.message
                                }


                                style={{


                                    position:
                                        "relative",


                                    width:
                                        "100%",


                                    height:
                                        "100%",


                                    flex:
                                        1,


                                    minHeight:
                                        0,


                                    display:
                                        "flex",


                                    flexDirection:
                                        "column",


                                    overflow:
                                        "hidden"


                                }}


                            >

                                {children}


                            </div>


                        </MysticOSSpatialRealityCore>


                    </TempleHarmonySurface>


                </TempleEnvironmentSurface>


            </MysticOSLivingSpaceSurface>


        </MysticOSSpatialComposition>

    );

}