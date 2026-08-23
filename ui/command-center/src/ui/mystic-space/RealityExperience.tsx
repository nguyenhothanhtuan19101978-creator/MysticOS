import {
    MysticReality3DRenderer
} from "./render3d/components/MysticReality3DRenderer";


import {
    MysticLivingReality3DScene
} from "./render3d/scene/MysticLivingReality3DScene";


export default function RealityExperience(){

    return (

        <MysticReality3DRenderer>

            <MysticLivingReality3DScene />

        </MysticReality3DRenderer>

    );

}