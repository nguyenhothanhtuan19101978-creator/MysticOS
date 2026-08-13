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



export function MysticLivingReality3DScene(){


const energy = 0.8;


const evolutionPoints = 12;



return (

<group>


    <MysticTempleEnvironment />



    <RealityCivilizationWorldRenderer>

        <ProceduralEnvironmentRenderer>

    <RealityAvatarPresenceRenderer

        energy={energy}

    />

</ProceduralEnvironmentRenderer>

    </RealityCivilizationWorldRenderer>



    



    <RealityEvolutionPath

        points={evolutionPoints}

    />


</group>


);


}