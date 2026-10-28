$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-015 ==="
Write-Host "Reality Intelligence Visualization Nexus"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/living-scene/intelligence",
"src/ui/mystic-space/living-scene/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

    New-Item `
    -ItemType Directory `
    -Force `
    $dir | Out-Null

}



Write-Host "[1/7] Intelligence Contract"


@'
export interface MysticRealityIntelligenceState {

    decision:number;

    learning:number;

    civilization:number;

    strategic:number;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticRealityIntelligenceState.ts"



Write-Host "[2/7] Intelligence Runtime Engine"


@'
export class MysticRealityIntelligenceEngine {


generate(){


return {


decision:0.82,


learning:0.78,


civilization:0.74,


strategic:0.86,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/intelligence/MysticRealityIntelligenceEngine.ts"



Write-Host "[3/7] Update Living Scene Renderer"


$renderer =
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"


$content =
Get-Content $renderer -Raw



$content =
$content.Replace(

'import {
    MysticRealityFeedbackEngine
} from "../feedback/MysticRealityFeedbackEngine";',

'import {
    MysticRealityFeedbackEngine
} from "../feedback/MysticRealityFeedbackEngine";


import {
    MysticRealityIntelligenceEngine
} from "../intelligence/MysticRealityIntelligenceEngine";'

)



$content =
$content.Replace(

'const feedback =
        new MysticRealityFeedbackEngine()
        .generate();',

'const feedback =
        new MysticRealityFeedbackEngine()
        .generate();


    const intelligence =
        new MysticRealityIntelligenceEngine()
        .generate();'

)



$content =
$content.Replace(

'data-civilization-state={feedback.civilization}',

'data-civilization-state={feedback.civilization}

            data-decision-intelligence={intelligence.decision}

            data-learning-intelligence={intelligence.learning}

            data-civilization-intelligence={intelligence.civilization}

            data-strategic-intelligence={intelligence.strategic}'

)



$content =
$content.Replace(

'</div>


        </section>',

'
            <div
                data-intelligence-nexus="true"
            >

                <div>
                    Decision:
                    {intelligence.decision}
                </div>

                <div>
                    Learning:
                    {intelligence.learning}
                </div>

                <div>
                    Civilization:
                    {intelligence.civilization}
                </div>

                <div>
                    Strategic:
                    {intelligence.strategic}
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
 "mck":"MCK-SPATIAL-VISUAL-015",
 "name":"Reality Intelligence Visualization Nexus",
 "status":"implemented",
 "layer":"intelligence-visual-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-015.json"



Write-Host "[5/7] Type Check"


npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    throw "TypeScript validation failed"
}



Write-Host "[6/7] Build"


npm run build

if($LASTEXITCODE -ne 0){
    throw "Build validation failed"
}



Write-Host "[7/7] Architecture"


npx tsx tools/architecture/run.ts

if($LASTEXITCODE -ne 0){
    throw "Architecture validation failed"
}



Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-015 COMPLETE"