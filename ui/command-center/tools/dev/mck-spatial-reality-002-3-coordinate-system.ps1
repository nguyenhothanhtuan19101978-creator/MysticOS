# ==================================================
# MCK-SPATIAL-REALITY-002.3
# Spatial Coordinate System
# ==================================================

$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-002.3 ==="



@'
export interface SpatialVector3 {

    x:number;

    y:number;

    z:number;

}



export interface SpatialTransform {


    position:SpatialVector3;


    rotation:SpatialVector3;


    scale:number;


}



export const identityTransform:

SpatialTransform = {


position:{

    x:0,

    y:0,

    z:0

},


rotation:{

    x:0,

    y:0,

    z:0

},


scale:1


};
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialCoordinateSystem.ts"



@'
import type {

ReactNode

} from "react";


import type {

SpatialTransform

} from "./SpatialCoordinateSystem";



interface Props {


id:string;


transform?:SpatialTransform;


children:ReactNode;


}



export function SpatialCoordinateNode({

id,

transform,

children

}:Props){



const spatial =

transform ?? {


position:{
x:0,
y:0,
z:0
},


rotation:{
x:0,
y:0,
z:0
},


scale:1


};



return (


<section


data-coordinate-node={id}



style={{


position:"relative",


width:"100%",


transform:


`

translate3d(
${spatial.position.x}px,
${spatial.position.y}px,
${spatial.position.z}px
)

rotateX(${spatial.rotation.x}deg)

rotateY(${spatial.rotation.y}deg)

rotateZ(${spatial.rotation.z}deg)

scale(${spatial.scale})

`,



transformStyle:

"preserve-3d"



}}



>


{children}


</section>


);



}
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialCoordinateNode.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-002.3 COMPLETE"