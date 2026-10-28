# ==================================================
# MCK-SPATIAL-REALITY-003.1
# Living Reality Runtime Integration
# ==================================================

$root="src/ui/mystic-space/reality"


@'
import type {
    ReactNode
} from "react";


import {
    SpatialCameraProvider
} from "./SpatialCameraProvider";


import {
    SpatialPresenceLayer
} from "./SpatialPresenceLayer";


import {
    SpatialRealitySceneComposerLayer
} from "./SpatialRealitySceneComposerLayer";



interface Props {

    children:ReactNode;

}



export function LivingRealityRuntime({

    children

}:Props){


return (

<SpatialCameraProvider>


<SpatialPresenceLayer>


<SpatialRealitySceneComposerLayer>


{children}


</SpatialRealitySceneComposerLayer>


</SpatialPresenceLayer>


</SpatialCameraProvider>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/LivingRealityRuntime.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-003.1 COMPLETE"