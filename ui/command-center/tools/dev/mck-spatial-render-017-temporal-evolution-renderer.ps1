$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-017 ==="
Write-Host "Reality Temporal Evolution Renderer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/temporal",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Temporal Contract"



@'
export type TemporalPhase =

    | "past"
    | "present"
    | "future";



export interface RealityTemporalState {


phase:TemporalPhase;


progress:number;


evolution:number;


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityTemporalState.ts"



Write-Host "[2/8] Temporal Runtime"



@'
import type {

RealityTemporalState

} from "../contracts/RealityTemporalState";



export class RealityTemporalEvolutionRuntime {


private state:
RealityTemporalState={


phase:"present",


progress:0.5,


evolution:0.7


};



setPhase(

phase:RealityTemporalState["phase"]

){


this.state.phase=phase;


}



advance(

value:number

){


this.state.progress=value;


}



getState(){

return this.state;

}



}

'@ | Set-Content `
"src/ui/mystic-space/render3d/temporal/RealityTemporalEvolutionRuntime.ts"



Write-Host "[3/8] Evolution Path Renderer"



@'
interface Props {


points:number;


}



export function RealityEvolutionPath({

points

}:Props){



return (


<group

name="temporal-evolution-path"

>


{

Array.from({

length:points

}).map((_,index)=>(


<mesh

key={index}

position={[

index*1.5,

0,

0

]}

>


<sphereGeometry

args={[0.05]}

/>


<meshStandardMaterial

emissive="#55ccff"

emissiveIntensity={1}

/>


</mesh>


))


}



</group>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/temporal/RealityEvolutionPath.tsx"



Write-Host "[4/8] Temporal Projection Surface"



@'
interface Props {


phase:string;


children:any;


}



export function TemporalRealitySurface({

phase,

children

}:Props){



return (

<group

name={`temporal-${phase}`}

>

{children}

</group>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/temporal/TemporalRealitySurface.tsx"



Write-Host "[5/8] Export"



@'
export {

RealityTemporalEvolutionRuntime

}

from "./temporal/RealityTemporalEvolutionRuntime";


export {

RealityEvolutionPath

}

from "./temporal/RealityEvolutionPath";


export {

TemporalRealitySurface

}

from "./temporal/TemporalRealitySurface";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-017",
 "name":"Reality Temporal Evolution Renderer",
 "status":"implemented",
 "layer":"temporal-evolution-rendering"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-017.json"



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
Write-Host "MCK-SPATIAL-RENDER-017 COMPLETE"