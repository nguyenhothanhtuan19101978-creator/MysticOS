$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-013 ==="
Write-Host "Presence Aura & Reality Energy Projection"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/living-scene/presence",
"src/ui/mystic-space/living-scene/energy",
"src/ui/mystic-space/living-scene/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Presence Aura Contract"


@'
export interface MysticPresenceAuraState {

    intensity:number;

    radius:number;

    active:boolean;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticPresenceAuraState.ts"



Write-Host "[2/7] Reality Energy Contract"


@'
export interface MysticRealityEnergyState {

    energy:number;

    resonance:number;

    projection:boolean;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticRealityEnergyState.ts"



Write-Host "[3/7] Presence Aura Engine"


@'
export class MysticPresenceAuraEngine {


generate(){


return {


intensity:0.9,


radius:120,


active:true,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/presence/MysticPresenceAuraEngine.ts"



Write-Host "[4/7] Reality Energy Engine"


@'
export class MysticRealityEnergyEngine {


generate(){


return {


energy:0.85,


resonance:0.7,


projection:true,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/energy/MysticRealityEnergyEngine.ts"



Write-Host "[5/7] Update Living Scene Renderer"



$renderer =
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"


$content =
Get-Content $renderer -Raw



$content =
$content.Replace(

'import {
    MysticLivingMotionEngine
} from "../motion/MysticLivingMotionEngine";',

'import {
    MysticLivingMotionEngine
} from "../motion/MysticLivingMotionEngine";


import {
    MysticPresenceAuraEngine
} from "../presence/MysticPresenceAuraEngine";


import {
    MysticRealityEnergyEngine
} from "../energy/MysticRealityEnergyEngine";'

)



$content =
$content.Replace(

'const livingMotion =
        new MysticLivingMotionEngine()
        .generate();',

'const livingMotion =
        new MysticLivingMotionEngine()
        .generate();


    const aura =
        new MysticPresenceAuraEngine()
        .generate();


    const energy =
        new MysticRealityEnergyEngine()
        .generate();'

)



$content =
$content.Replace(

'data-motion-velocity={livingMotion.velocity}',

'data-motion-velocity={livingMotion.velocity}

            data-presence-aura={aura.intensity}

            data-aura-radius={aura.radius}

            data-reality-energy={energy.energy}

            data-energy-projection={energy.projection}'

)



$content =
$content.Replace(

'Reality Presence',

'Reality Presence

            <div
                data-presence-aura="true"
            >
                Presence Aura
            </div>

            <div
                data-reality-energy="true"
            >
                Reality Energy
            </div>'

)



Set-Content `
$renderer `
$content



Write-Host "[6/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-013",
 "name":"Presence Aura & Reality Energy Projection",
 "status":"implemented",
 "layer":"presence-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-013.json"



Write-Host "[7/7] Validation"


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts



Write-Host ""

Write-Host "MCK-SPATIAL-VISUAL-013 COMPLETE"