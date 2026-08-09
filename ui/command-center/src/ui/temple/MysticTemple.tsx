import {
    TempleShell
}
from "./TempleShell";


import {
    MysticOSPresence
}
from "./MysticOSPresence";


import {
    MysticOSStateProvider,

    useMysticOSState
}
from "./state/MysticOSStateProvider";


import {
    MysticOSLivingSpaceSurface
}
from "./space/MysticOSLivingSpaceSurface";


import {
    TempleLivingSpaceSurface
}
from "./space/TempleLivingSpaceSurface";


import {
    TempleLivingRhythm
}
from "./space/TempleLivingRhythm";


import {
    TempleEnvironmentSurface
}
from "./space/TempleEnvironmentSurface";


import {
    TempleHarmonySurface
}
from "./space/TempleHarmonySurface";


import {
    MysticOSSpatialComposition
}
from "./space/MysticOSSpatialComposition";


import {
    TempleSpatialExpansion
}
from "./space/TempleSpatialExpansion";


import {
    TempleSpaceAnchor
}
from "./space/TempleSpaceAnchor";


import {
    TempleAtmosphere
}
from "./atmosphere/TempleAtmosphere";


import {
    TempleDynamicLight
}
from "./atmosphere/TempleDynamicLight";


import {
    MysticOSPresenceAura
}
from "./atmosphere/MysticOSPresenceAura";


import {
    TempleAmbientMotion
}
from "./atmosphere/TempleAmbientMotion";


import {
    TempleSymbol
}
from "./atmosphere/TempleSymbol";


import {
    TempleEmblem
}
from "./atmosphere/TempleEmblem";


import {
    TempleIdentityComposition
}
from "./atmosphere/TempleIdentityComposition";


import {
    mapMysticOSAtmosphereState
}
from "./atmosphere/MysticOSAtmosphereStateTransition";


import {
    MYSTICOS_LIVING_SPACE_STATE
}
from "./state/MysticOSLivingSpaceState";


import {
    MYSTICOS_CORE_COMPOSITION
}
from "./state/MysticOSSpatialComposition";


import {
    MYSTICOS_TEMPLE_SYMBOL
}
from "./state/TempleSymbolState";


import {
    MYSTICOS_TEMPLE_EMBLEM
}
from "./state/TempleEmblemState";


import {
    MYSTICOS_TEMPLE_IDENTITY
}
from "./state/TempleIdentityCompositionState";


import {
    MYSTICOS_TEMPLE_EXPANSION
}
from "./state/TempleSpatialExpansionState";


import {
    MYSTICOS_TEMPLE_SPACE_ANCHOR
}
from "./state/TempleSpaceAnchorState";


import {
    MYSTICOS_TEMPLE_LIVING_SPACE
}
from "./state/TempleLivingSpaceState";


import {
    MYSTICOS_TEMPLE_LIVING_RHYTHM
}
from "./state/TempleLivingRhythmState";


import {
    MYSTICOS_TEMPLE_ENVIRONMENT
}
from "./state/TempleEnvironmentState";


import {
    MYSTICOS_TEMPLE_HARMONY
}
from "./state/TempleHarmonyState";



export function MysticTemple(){


    return (

        <MysticOSStateProvider>

            <MysticTempleRuntime />

        </MysticOSStateProvider>

    );

}



function MysticTempleRuntime(){


    const mysticState =

        useMysticOSState();



    const transition =

        mapMysticOSAtmosphereState(

            mysticState.state

        );



    const atmosphere = {


        id:

            "mysticos-temple-atmosphere",


        mode:

            transition.atmosphereMode,


        intensity:

            transition.intensity,


        enabled:

            true

    };



    const light = {


        id:

            "mysticos-dynamic-light",


        mode:

            transition.lightMode,


        intensity:

            transition.intensity,


        color:

            "255,215,0",


        enabled:

            true

    };



    const aura = {


        id:

            "mysticos-presence-aura",


        mode:

            transition.auraMode,


        intensity:

            transition.intensity,


        color:

            "255,215,0",


        enabled:

            true

    };



    const motion = {


        id:

            "mysticos-ambient-motion",


        mode:

            "FLOW" as const,


        duration:

            12000,


        enabled:

            true

    };



    return (

        <TempleShell>


            <MysticOSLivingSpaceSurface

                space={

                    MYSTICOS_LIVING_SPACE_STATE

                }

            >


                <TempleLivingSpaceSurface

                    living={

                        MYSTICOS_TEMPLE_LIVING_SPACE

                    }

                >


                    <TempleLivingRhythm

                        rhythm={

                            MYSTICOS_TEMPLE_LIVING_RHYTHM

                        }

                    >


                        <TempleEnvironmentSurface

                            environment={

                                MYSTICOS_TEMPLE_ENVIRONMENT

                            }

                        >


                            <TempleHarmonySurface

                                harmony={

                                    MYSTICOS_TEMPLE_HARMONY

                                }

                            >


                                <TempleSpatialExpansion

                                    expansion={

                                        MYSTICOS_TEMPLE_EXPANSION

                                    }

                                >


                                    <TempleSpaceAnchor

                                        anchor={

                                            MYSTICOS_TEMPLE_SPACE_ANCHOR

                                        }

                                    />



                                    <TempleAtmosphere

                                        atmosphere={

                                            atmosphere

                                        }

                                    >


                                        <TempleDynamicLight

                                            light={

                                                light

                                            }

                                        >


                                            <TempleAmbientMotion

                                                motion={

                                                    motion

                                                }

                                            >


                                                <TempleIdentityComposition

                                                    identity={

                                                        MYSTICOS_TEMPLE_IDENTITY

                                                    }

                                                >


                                                    <TempleSymbol

                                                        symbol={

                                                            MYSTICOS_TEMPLE_SYMBOL

                                                        }

                                                    />



                                                    <TempleEmblem

                                                        emblem={

                                                            MYSTICOS_TEMPLE_EMBLEM

                                                        }

                                                    />



                                                    <MysticOSSpatialComposition

                                                        composition={

                                                            MYSTICOS_CORE_COMPOSITION

                                                        }

                                                    >


                                                        <MysticOSPresenceAura

                                                            aura={

                                                                aura

                                                            }

                                                        >


                                                            <MysticOSPresence />


                                                        </MysticOSPresenceAura>


                                                    </MysticOSSpatialComposition>



                                                </TempleIdentityComposition>



                                            </TempleAmbientMotion>



                                        </TempleDynamicLight>



                                    </TempleAtmosphere>



                                </TempleSpatialExpansion>



                            </TempleHarmonySurface>



                        </TempleEnvironmentSurface>



                    </TempleLivingRhythm>



                </TempleLivingSpaceSurface>



            </MysticOSLivingSpaceSurface>


        </TempleShell>

    );

}