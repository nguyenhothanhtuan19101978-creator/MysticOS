$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-006 ==="
Write-Host "Reality Lighting & Atmosphere Engine"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/atmosphere",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Atmosphere Contract"



@'
export type RealityAtmosphereMood =

    | "calm"
    | "awaken"
    | "intelligence"
    | "civilization";



export interface RealityAtmosphereState {

    mood:RealityAtmosphereMood;

    intensity:number;

    energy:number;

}
'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityAtmosphereState.ts"



Write-Host "[2/8] Atmosphere Runtime"



@'
import type {

RealityAtmosphereState

} from "../contracts/RealityAtmosphereState";



export class RealityAtmosphereRuntime {


private state:RealityAtmosphereState={


mood:"awaken",


intensity:0.8,


energy:0.7


};



getState(){

return this.state;

}



setMood(

mood:RealityAtmosphereState["mood"]

){

this.state.mood=mood;

}


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/atmosphere/RealityAtmosphereRuntime.ts"



Write-Host "[3/8] Create Atmosphere Renderer"



@'
export function MysticRealityAtmosphere(){


return (

<>


<ambientLight

intensity={0.45}

/>



<directionalLight

position={[5,8,5]}

intensity={1.2}

/>



<pointLight

position={[0,2,0]}

intensity={2}

distance={10}

/>



<fog

attach="fog"

args={[

"#111111",

5,

30

]}

/>


</>

);


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/atmosphere/MysticRealityAtmosphere.tsx"



Write-Host "[4/8] Export"



@'
export {

RealityAtmosphereRuntime

}

from "./atmosphere/RealityAtmosphereRuntime";


export {

MysticRealityAtmosphere

}

from "./atmosphere/MysticRealityAtmosphere";
'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[5/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-006",
 "name":"Reality Lighting & Atmosphere Engine",
 "status":"implemented",
 "layer":"lighting-atmosphere-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-006.json"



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
Write-Host "MCK-SPATIAL-RENDER-006 COMPLETE"