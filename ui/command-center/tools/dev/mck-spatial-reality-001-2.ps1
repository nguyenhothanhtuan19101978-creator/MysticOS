# ==================================================
# MCK-SPATIAL-REALITY-001.2
# Spatial Object Runtime
# ==================================================


$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-001.2 ==="



New-Item `
    -ItemType Directory `
    -Force `
    -Path $root | Out-Null



@'
import type {
    ReactNode
} from "react";


interface Props {

    x:number;

    y:number;

    z:number;

    scale?:number;

    rotate?:number;

    depth?:number;

    children:ReactNode;

}



export function SpatialObject({

    x,

    y,

    z,

    scale = 1,

    rotate = 0,

    depth = 0,

    children

}:Props){


return (

<div


data-spatial-object="true"


style={{


position:"absolute",


left:"50%",


top:"50%",



transform:


`

translate3d(
${x}px,
${y}px,
${z + depth}px
)

scale(${scale})

rotateY(${rotate}deg)

`,



transformStyle:"preserve-3d"



}}



>


{children}


</div>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialObject.tsx"



@'
export interface SpatialObjectDescriptor {


id:string;


x:number;


y:number;


z:number;


scale?:number;


rotate?:number;


}



export class SpatialObjectRegistry {


private objects:

Map<string,SpatialObjectDescriptor>


= new Map();



register(

object:SpatialObjectDescriptor

){


this.objects.set(

object.id,

object

);


}



get(

id:string

){


return this.objects.get(id);


}



all(){


return Array.from(

this.objects.values()

);


}



}



export const spatialObjectRegistry =

new SpatialObjectRegistry();

'@ | Out-File `
-Encoding utf8 `
"$root/SpatialObjectRegistry.ts"



@'
import type {
    ReactNode
} from "react";


interface Props {

children:ReactNode;

}



export function RealityScene({

children

}:Props){


return (

<div

data-reality-scene="true"

style={{


position:"relative",


width:"100%",


height:"100%",


transformStyle:"preserve-3d"



}}

>


{children}


</div>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/RealityScene.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-001.2 COMPLETE"