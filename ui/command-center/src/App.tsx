import {
    MysticReality3DRenderer
} from "./ui/mystic-space/render3d/components/MysticReality3DRenderer";


import {
    MysticLivingReality3DScene
} from "./ui/mystic-space/render3d/scene/MysticLivingReality3DScene";


export default function App(){

    return (

        <MysticReality3DRenderer>

            <MysticLivingReality3DScene />

        </MysticReality3DRenderer>

    );

}
