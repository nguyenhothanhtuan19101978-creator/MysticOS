// src/ui/mystic-space/render3d/scene/MysticLivingReality3DScene.tsx


import {
    MysticTempleEnvironment
} from "../components/MysticTempleEnvironment";


import {
    RealityCivilizationWorldRenderer
} from "../civilization/RealityCivilizationWorldRenderer";


import {
    ProceduralEnvironmentRenderer
} from "../procedural/ProceduralEnvironmentRenderer";


import {
    RealityAvatarPresenceRenderer
} from "../avatar/RealityAvatarPresenceRenderer";


import {
    RealityEvolutionPath
} from "../temporal/RealityEvolutionPath";


import {
    RealityEnergyFieldProjection
} from "../energy/RealityEnergyFieldProjection";


import {
    RealityEnergyFieldBindingRuntime
} from "../runtime/RealityEnergyFieldBindingRuntime";



export function MysticLivingReality3DScene(){



    /*
        Living Reality Intelligence Sources

        Later binding:

        Reality Intelligence Runtime
                |
                v
        Scene Adaptation

    */


    const energy = 0.8;


    const evolutionPoints = 12;



    /*
        MCK-SPATIAL-RENDER-022.1

        Reality Energy
              |
              v
        3D Field Binding

    */


    const energyField =
        new RealityEnergyFieldBindingRuntime()
            .bind(
                energy
            );



    return (

        <group

            data-mystic-living-reality-scene="true"

        >



            {/*
                Temple Core Environment

                Foundation layer
            */}

            <MysticTempleEnvironment />




            {/*
                Reality Energy Field

                Intelligence -> Spatial Projection

            */}

            <RealityEnergyFieldProjection

                field={
                    energyField
                }

            />




            {/*
                Civilization World

                Contains:

                - Procedural Environment
                - Avatar Presence

            */}


            <RealityCivilizationWorldRenderer>


                <ProceduralEnvironmentRenderer>


                    <RealityAvatarPresenceRenderer

                        energy={
                            energy
                        }

                    />


                </ProceduralEnvironmentRenderer>


            </RealityCivilizationWorldRenderer>





            {/*
                Evolution Timeline Projection

            */}


            <RealityEvolutionPath

                points={
                    evolutionPoints
                }

            />



        </group>

    );

}