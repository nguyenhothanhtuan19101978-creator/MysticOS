$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-008 ==="
Write-Host "Reality Particle & Energy Field System"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/energy",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Energy Field Contract"



@'
export type RealityEnergyFieldType =

    | "temple"
    | "presence"
    | "intelligence"
    | "civilization";



export interface RealityEnergyFieldState {


type:RealityEnergyFieldType;


intensity:number;


particleCount:number;


}


'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityEnergyFieldState.ts"



Write-Host "[2/8] Energy Runtime"



@'
import type {

RealityEnergyFieldState

} from "../contracts/RealityEnergyFieldState";



export class RealityEnergyFieldRuntime {


private fields:
RealityEnergyFieldState[]=[];



register(

field:RealityEnergyFieldState

){

this.fields.push(field);

}



getFields(){

return this.fields;

}


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/energy/RealityEnergyFieldRuntime.ts"



Write-Host "[3/8] Particle Renderer"



@'
import {

Points,

PointMaterial

} from "@react-three/drei";



export function MysticRealityEnergyField(){


const particles = Array.from({

length:120

});



return (


<Points>

{

particles.map((_,index)=>(


<point

key={index}

position={[

Math.random()*6-3,

Math.random()*4,

Math.random()*6-3

]}

/>


))

}


<PointMaterial

transparent

size={0.05}

/>


</Points>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/energy/MysticRealityEnergyField.tsx"



Write-Host "[4/8] Energy Pulse Runtime"



@'
import {

useFrame

} from "@react-three/fiber";



export function useEnergyPulse(){


useFrame(({clock})=>{


const energy =

(Math.sin(clock.elapsedTime)+1)/2;



return energy;


});


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/energy/useEnergyPulse.ts"



Write-Host "[5/8] Export"



@'
export {

RealityEnergyFieldRuntime

}

from "./energy/RealityEnergyFieldRuntime";


export {

MysticRealityEnergyField

}

from "./energy/MysticRealityEnergyField";


export {

useEnergyPulse

}

from "./energy/useEnergyPulse";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-008",
 "name":"Reality Particle & Energy Field System",
 "status":"implemented",
 "layer":"particle-energy-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-008.json"



Write-Host "[7/8] Validation"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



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
Write-Host "MCK-SPATIAL-RENDER-008 COMPLETE"