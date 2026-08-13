$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-018 ==="
Write-Host "Reality Civilization Wisdom Visualization Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/living-scene/wisdom",
"src/ui/mystic-space/living-scene/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

    New-Item `
    -ItemType Directory `
    -Force `
    $dir | Out-Null

}



Write-Host "[1/7] Wisdom Contract"



@'
export interface MysticCivilizationWisdomState {

    wisdomAccumulation:number;

    patternUnderstanding:number;

    insightGeneration:number;

    foresightCapability:number;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticCivilizationWisdomState.ts"



Write-Host "[2/7] Wisdom Runtime Engine"



@'
export class MysticCivilizationWisdomEngine {


generate(){


return {


wisdomAccumulation:0.84,


patternUnderstanding:0.89,


insightGeneration:0.77,


foresightCapability:0.81,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/wisdom/MysticCivilizationWisdomEngine.ts"



Write-Host "[3/7] Renderer Integration"



$renderer =
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"


$content =
Get-Content $renderer -Raw



$content =
$content.Replace(

'import {
    MysticCivilizationMemoryEngine
} from "../memory/MysticCivilizationMemoryEngine";',

'import {
    MysticCivilizationMemoryEngine
} from "../memory/MysticCivilizationMemoryEngine";


import {
    MysticCivilizationWisdomEngine
} from "../wisdom/MysticCivilizationWisdomEngine";'

)



$content =
$content.Replace(

'const memory =
        new MysticCivilizationMemoryEngine()
        .generate();',

'const memory =
        new MysticCivilizationMemoryEngine()
        .generate();


    const wisdom =
        new MysticCivilizationWisdomEngine()
        .generate();'

)



$content =
$content.Replace(

'data-evolution-records={memory.evolutionRecords}',

'data-evolution-records={memory.evolutionRecords}

            data-wisdom-accumulation={wisdom.wisdomAccumulation}

            data-pattern-understanding={wisdom.patternUnderstanding}

            data-insight-generation={wisdom.insightGeneration}

            data-foresight-capability={wisdom.foresightCapability}'

)



$content =
$content.Replace(

'</section>',

'
            <div
                data-civilization-wisdom="true"
            >

                <div>
                    Wisdom:
                    {wisdom.wisdomAccumulation}
                </div>

                <div>
                    Pattern Understanding:
                    {wisdom.patternUnderstanding}
                </div>

                <div>
                    Insight:
                    {wisdom.insightGeneration}
                </div>

                <div>
                    Foresight:
                    {wisdom.foresightCapability}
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
 "mck":"MCK-SPATIAL-VISUAL-018",
 "name":"Reality Civilization Wisdom Visualization Layer",
 "status":"implemented",
 "layer":"civilization-wisdom-visual-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-018.json"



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
Write-Host "MCK-SPATIAL-VISUAL-018 COMPLETE"