$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-013 ==="
Write-Host "Reality Civilization World Renderer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/civilization",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Civilization World Contract"



@'
export type CivilizationZoneType =

    | "temple"
    | "knowledge"
    | "intelligence"
    | "command";



export interface CivilizationWorldState {


worldId:string;


zones:CivilizationZoneType[];


stability:number;


evolution:number;


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/CivilizationWorldState.ts"



Write-Host "[2/8] World Runtime"



@'
import type {

CivilizationWorldState

} from "../contracts/CivilizationWorldState";



export class CivilizationWorldRuntime {


private state:CivilizationWorldState={


worldId:"mysticos-world",


zones:[

"temple",

"knowledge",

"intelligence",

"command"

],


stability:0.9,


evolution:0.8


};



getState(){

return this.state;

}



}

'@ | Set-Content `
"src/ui/mystic-space/render3d/civilization/CivilizationWorldRuntime.ts"



Write-Host "[3/8] Civilization Renderer"



@'
interface Props {


children:any;


}



export function RealityCivilizationWorldRenderer({

children

}:Props){


return (


<group

name="mysticos-civilization-world"


>


{children}


</group>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/civilization/RealityCivilizationWorldRenderer.tsx"



Write-Host "[4/8] Zone Renderer"



@'
interface Props {


name:string;


children:any;


}



export function CivilizationZoneRenderer({

name,

children

}:Props){


return (

<group

name={name}

>

{children}

</group>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/civilization/CivilizationZoneRenderer.tsx"



Write-Host "[5/8] Export"



@'
export {

CivilizationWorldRuntime

}

from "./civilization/CivilizationWorldRuntime";


export {

RealityCivilizationWorldRenderer

}

from "./civilization/RealityCivilizationWorldRenderer";


export {

CivilizationZoneRenderer

}

from "./civilization/CivilizationZoneRenderer";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-013",
 "name":"Reality Civilization World Renderer",
 "status":"implemented",
 "layer":"civilization-world-rendering"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-013.json"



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
Write-Host "MCK-SPATIAL-RENDER-013 COMPLETE"