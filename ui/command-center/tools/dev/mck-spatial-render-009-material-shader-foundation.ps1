$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-009 ==="
Write-Host "Reality Material & Shader Foundation"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/material",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Material Contract"



@'
export type RealityMaterialType =

    | "stone"
    | "energy"
    | "metal"
    | "crystal";



export interface RealityMaterialState {


type:RealityMaterialType;


roughness:number;


emission:number;


}


'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityMaterialState.ts"



Write-Host "[2/8] Material Runtime"



@'
import type {

RealityMaterialState

} from "../contracts/RealityMaterialState";



export class RealityMaterialRuntime {


private materials:
RealityMaterialState[]=[];



register(

material:RealityMaterialState

){

this.materials.push(material);

}



getMaterials(){

return this.materials;

}


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/material/RealityMaterialRuntime.ts"



Write-Host "[3/8] Material Components"



@'
export function MysticTempleMaterial(){


return (

<meshStandardMaterial

roughness={0.75}

metalness={0.15}

/>

);


}



export function MysticEnergyMaterial(){


return (

<meshStandardMaterial

emissive="#6f6cff"

emissiveIntensity={2}

roughness={0.25}

metalness={0.5}

/>

);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/material/MysticRealityMaterials.tsx"



Write-Host "[4/8] Shader Layer Contract"



@'
export interface RealityShaderConfiguration {


enabled:boolean;


intensity:number;


}


export const RealityShaderDefault:RealityShaderConfiguration={


enabled:true,


intensity:1


};

'@ | Set-Content `
"src/ui/mystic-space/render3d/material/RealityShaderConfiguration.ts"



Write-Host "[5/8] Export"



@'
export {

RealityMaterialRuntime

}

from "./material/RealityMaterialRuntime";


export {

MysticTempleMaterial,

MysticEnergyMaterial

}

from "./material/MysticRealityMaterials";


export {

RealityShaderDefault

}

from "./material/RealityShaderConfiguration";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-009",
 "name":"Reality Material & Shader Foundation",
 "status":"implemented",
 "layer":"material-shader-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-009.json"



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
Write-Host "MCK-SPATIAL-RENDER-009 COMPLETE"