// src/ui/mystic-space/render3d/scene/MysticLivingReality3DScene.tsx


import {
    MysticTempleEnvironment
} from "../components/MysticTempleEnvironment";


import {
    FounderRealityPresence3D
} from "../../entities/FounderRealityPresence3D";


import {
    RealityEnergyFieldProjection
} from "../energy/RealityEnergyFieldProjection";


import {
    RealityEnergyFieldBindingRuntime
} from "../runtime/RealityEnergyFieldBindingRuntime";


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



export function MysticLivingReality3DScene(){


    /*
        MCK-REALITY-3D-RESTORE-006

        Restored layers:

        1. Temple
        2. Founder Spatial Presence
        3. Energy Field
        4. Civilization World
        5. Evolution Timeline

    */


    const energy = 0.8;


    const energyField =
        new RealityEnergyFieldBindingRuntime()
            .bind(
                energy
            );



    return (

        <group

            data-mystic-living-reality-scene="complete"

        >



            <MysticTempleEnvironment />



            <FounderRealityPresence3D />



            <RealityEnergyFieldProjection

                field={
                    energyField
                }

            />



            <RealityCivilizationWorldRenderer>


                <ProceduralEnvironmentRenderer>


                    <RealityAvatarPresenceRenderer

                        energy={
                            energy
                        }

                    />


                </ProceduralEnvironmentRenderer>


            </RealityCivilizationWorldRenderer>



            <RealityEvolutionPath

                points={
                    12
                }

            />


        </group>

    );

}