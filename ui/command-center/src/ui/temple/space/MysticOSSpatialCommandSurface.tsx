import type {
    ReactNode
} from "react";


import type {
    MysticOSSpatialCommandSurfaceContract
} from "./MysticOSSpatialCommandSurfaceContract";


import type {
    MysticOSSpatialInteractionContext
} from "./MysticOSSpatialInteractionAdapter";


import {
    MysticOSSpatialComposition
} from "./MysticOSSpatialComposition";


import {
    MysticOSLivingSpaceSurface
} from "./MysticOSLivingSpaceSurface";


import {
    TempleEnvironmentSurface
} from "./TempleEnvironmentSurface";
import type {
    MysticOSInteractionResponseContract
} from "../contracts/MysticOSInteractionResponseContract";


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


    children:
        ReactNode;

}



export function MysticOSSpatialCommandSurface({

    surface,

    interaction,

    response,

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


                        <div


                            data-command-surface-id={

                                surface.id

                            }


                            data-runtime-rooms={

                                runtimeRooms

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