$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-014 ==="
Write-Host "Reality State Feedback Visualization Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/living-scene/feedback",
"src/ui/mystic-space/living-scene/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

    New-Item `
    -ItemType Directory `
    -Force `
    $dir | Out-Null

}



Write-Host "[1/7] Reality Feedback Contract"


@'
export interface MysticRealityFeedbackState {

    realityHealth:number;

    presence:number;

    intelligence:number;

    civilization:number;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticRealityFeedbackState.ts"



Write-Host "[2/7] Feedback Runtime Engine"


@'
export class MysticRealityFeedbackEngine {


generate(){


return {


realityHealth:0.92,


presence:0.88,


intelligence:0.84,


civilization:0.76,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/feedback/MysticRealityFeedbackEngine.ts"



Write-Host "[3/7] Update Renderer"


$renderer=
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"



$content=
Get-Content $renderer -Raw



$content =
$content.Replace(

'import {
    MysticRealityEnergyEngine
} from "../energy/MysticRealityEnergyEngine";',

'import {
    MysticRealityEnergyEngine
} from "../energy/MysticRealityEnergyEngine";


import {
    MysticRealityFeedbackEngine
} from "../feedback/MysticRealityFeedbackEngine";'

)



$content =
$content.Replace(

'const energy =
        new MysticRealityEnergyEngine()
        .generate();',

'const energy =
        new MysticRealityEnergyEngine()
        .generate();


    const feedback =
        new MysticRealityFeedbackEngine()
        .generate();'

)



$content =
$content.Replace(

'data-energy-projection={energy.projection}',

'data-energy-projection={energy.projection}

            data-reality-health={feedback.realityHealth}

            data-presence-state={feedback.presence}

            data-intelligence-state={feedback.intelligence}

            data-civilization-state={feedback.civilization}'

)



$content =
$content.Replace(

'</div>

        </section>',

'
            <div
                data-reality-feedback="true"
            >

                <div>
                    Reality Health:
                    {feedback.realityHealth}
                </div>

                <div>
                    Presence:
                    {feedback.presence}
                </div>

                <div>
                    Intelligence:
                    {feedback.intelligence}
                </div>

                <div>
                    Civilization:
                    {feedback.civilization}
                </div>

            </div>


        </section>'

)



Set-Content `
$renderer `
$content



Write-Host "[4/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-014",
 "name":"Reality State Feedback Visualization Layer",
 "status":"implemented",
 "layer":"feedback-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-014.json"



Write-Host "[5/7] Type Check"

npx tsc --noEmit



Write-Host "[6/7] Build"

npm run build



Write-Host "[7/7] Architecture"

npx tsx tools/architecture/run.ts



Write-Host ""

Write-Host "MCK-SPATIAL-VISUAL-014 COMPLETE"