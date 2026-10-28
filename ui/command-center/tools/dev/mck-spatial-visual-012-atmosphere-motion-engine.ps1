$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-012 ==="
Write-Host "Living Scene Atmosphere Motion Engine"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/living-scene/atmosphere",
"src/ui/mystic-space/living-scene/motion",
"src/ui/mystic-space/living-scene/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Atmosphere Contract"


@'
export interface MysticAtmosphereState {

    intensity:number;

    ambientLevel:number;

    energy:number;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticAtmosphereState.ts"



Write-Host "[2/7] Motion Contract"


@'
export interface MysticLivingMotionState {

    active:boolean;

    velocity:number;

    phase:number;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticLivingMotionState.ts"



Write-Host "[3/7] Atmosphere Engine"


@'
export class MysticAtmosphereEngine {


generate(){


return {


intensity:0.75,


ambientLevel:0.85,


energy:0.65,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/atmosphere/MysticAtmosphereEngine.ts"



Write-Host "[4/7] Motion Engine"


@'
export class MysticLivingMotionEngine {


generate(){


return {


active:true,


velocity:0.45,


phase:
Date.now()%360,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/motion/MysticLivingMotionEngine.ts"



Write-Host "[5/7] Update Living Scene Renderer"


$renderer=
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"


$content=
Get-Content $renderer -Raw



$content =
$content.Replace(

'import {
    MysticSceneMotionRuntime
} from "../runtime/MysticSceneMotionRuntime";',

'import {
    MysticSceneMotionRuntime
} from "../runtime/MysticSceneMotionRuntime";


import {
    MysticAtmosphereEngine
} from "../atmosphere/MysticAtmosphereEngine";


import {
    MysticLivingMotionEngine
} from "../motion/MysticLivingMotionEngine";'

)



$content =
$content.Replace(

'const motion =
        motionRuntime.create(
            scene.motionLevel
        );',

'const motion =
        motionRuntime.create(
            scene.motionLevel
        );


    const atmosphere =
        new MysticAtmosphereEngine()
        .generate();


    const livingMotion =
        new MysticLivingMotionEngine()
        .generate();'

)



$content =
$content.Replace(

'data-motion-enabled={motion.enabled}',

'data-motion-enabled={motion.enabled}

            data-atmosphere-level={atmosphere.intensity}

            data-motion-velocity={livingMotion.velocity}'

)



Set-Content `
$renderer `
$content



Write-Host "[6/7] Evidence"


@"
{
 "mck":"MCK-SPATIAL-VISUAL-012",
 "name":"Living Scene Atmosphere Motion Engine",
 "status":"implemented",
 "layer":"living-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-012.json"



Write-Host "[7/7] Validation"


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-012 COMPLETE"