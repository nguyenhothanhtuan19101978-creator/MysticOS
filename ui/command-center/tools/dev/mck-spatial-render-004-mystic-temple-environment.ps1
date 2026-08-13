$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-004 ==="
Write-Host "Mystic Temple 3D Environment Foundation"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/temple",
"src/ui/mystic-space/render3d/components",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Temple Environment Contract"



@'
export interface MysticTempleEnvironmentState {

    active:boolean;

    energyLevel:number;

    pillarCount:number;

}
'@ | Set-Content `
"src/ui/mystic-space/render3d/temple/MysticTempleEnvironmentState.ts"



Write-Host "[2/8] Temple Runtime"



@'
export class MysticTempleEnvironmentRuntime {


state={

active:true,

energyLevel:1,

pillarCount:8

};


getState(){

return this.state;

}


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/temple/MysticTempleEnvironmentRuntime.ts"



Write-Host "[3/8] Create Temple 3D Component"



@'
import {

Box,

Cylinder,

Sphere

} from "@react-three/drei";



export function MysticTempleEnvironment(){


return (

<>


<ambientLight
intensity={0.6}
/>



<Box

position={[0,-0.5,0]}

scale={[8,0.2,8]}

>

<meshStandardMaterial />

</Box>



{Array.from({

length:8

}).map((_,index)=>(


<Cylinder

key={index}

position={[

Math.cos(index*Math.PI/4)*4,

1,

Math.sin(index*Math.PI/4)*4

]}

args={[

0.25,

0.25,

2

]}

>

<meshStandardMaterial />

</Cylinder>


))}



<Sphere

position={[0,1,0]}

>

<meshStandardMaterial />

</Sphere>



</>

);


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/components/MysticTempleEnvironment.tsx"



Write-Host "[4/8] Export"



@'
export {
MysticTempleEnvironment
}
from "./components/MysticTempleEnvironment";


export {
MysticTempleEnvironmentRuntime
}
from "./temple/MysticTempleEnvironmentRuntime";
'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[5/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-004",
 "name":"Mystic Temple 3D Environment Foundation",
 "status":"implemented",
 "layer":"temple-3d-environment"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-004.json"



Write-Host "[6/8] Type Check"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



Write-Host "[7/8] Build"



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[8/8] Architecture"



npx tsx tools/architecture/run.ts


if($LASTEXITCODE -ne 0){

throw "Architecture failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-004 COMPLETE"