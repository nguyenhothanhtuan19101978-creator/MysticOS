# ==================================================
# MCK-SPATIAL-REALITY-001.3
# Spatial Camera Runtime
# ==================================================


$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-001.3 ==="



New-Item `
-ItemType Directory `
-Force `
-Path $root | Out-Null



@'
export interface SpatialCameraState {


x:number;


y:number;


z:number;


zoom:number;


rotation:number;


}



export const defaultSpatialCamera:

SpatialCameraState = {


x:0,


y:0,


z:800,


zoom:1,


rotation:0


};



export class SpatialCamera {


private state:

SpatialCameraState;



constructor(

initial:

SpatialCameraState = defaultSpatialCamera

){


this.state = initial;


}



getState(){

return this.state;

}



move(

x:number,

y:number,

z:number

){


this.state = {


...this.state,


x,

y,

z


};


}



zoom(

value:number

){


this.state = {


...this.state,


zoom:value


};


}



rotate(

value:number

){


this.state = {


...this.state,


rotation:value


};


}



}



export const mysticSpatialCamera =

new SpatialCamera();

'@ | Out-File `
-Encoding utf8 `
"$root/SpatialCamera.ts"



@'
import type {
ReactNode
} from "react";


import {

mysticSpatialCamera

} from "./SpatialCamera";



interface Props {


children:ReactNode;


}



export function SpatialCameraView({

children

}:Props){



const camera =

mysticSpatialCamera.getState();



return (

<div


data-spatial-camera="true"


style={{


position:"relative",


width:"100%",


height:"100%",



transform:


`

translate3d(
${-camera.x}px,
${-camera.y}px,
${-camera.z}px
)

scale(${camera.zoom})

rotateY(${camera.rotation}deg)

`,



transformStyle:

"preserve-3d"



}}


>


{children}


</div>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialCameraView.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-001.3 COMPLETE"