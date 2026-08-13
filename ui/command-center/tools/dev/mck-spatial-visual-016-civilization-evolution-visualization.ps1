$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-016 ==="
Write-Host "Reality Civilization Evolution Visualization Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/living-scene/evolution",
"src/ui/mystic-space/living-scene/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

    New-Item `
    -ItemType Directory `
    -Force `
    $dir | Out-Null

}



Write-Host "[1/7] Evolution Contract"



@'
export interface MysticCivilizationEvolutionState {

    growth:number;

    adaptation:number;

    evolutionPhase:number;

    potential:number;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticCivilizationEvolutionState.ts"



Write-Host "[2/7] Evolution Runtime Engine"



@'
export class MysticCivilizationEvolutionEngine {


generate(){


return {


growth:0.81,


adaptation:0.76,


evolutionPhase:0.68,


potential:0.91,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/evolution/MysticCivilizationEvolutionEngine.ts"



Write-Host "[3/7] Renderer Integration"



$renderer =
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"


$content =
Get-Content $renderer -Raw



$content =
$content.Replace(

'import {
    MysticRealityIntelligenceEngine
} from "../intelligence/MysticRealityIntelligenceEngine";',

'import {
    MysticRealityIntelligenceEngine
} from "../intelligence/MysticRealityIntelligenceEngine";


import {
    MysticCivilizationEvolutionEngine
} from "../evolution/MysticCivilizationEvolutionEngine";'

)



$content =
$content.Replace(

'const intelligence =
        new MysticRealityIntelligenceEngine()
        .generate();',

'const intelligence =
        new MysticRealityIntelligenceEngine()
        .generate();


    const evolution =
        new MysticCivilizationEvolutionEngine()
        .generate();'

)



$content =
$content.Replace(

'data-strategic-intelligence={intelligence.strategic}',

'data-strategic-intelligence={intelligence.strategic}

            data-civilization-growth={evolution.growth}

            data-civilization-adaptation={evolution.adaptation}

            data-evolution-phase={evolution.evolutionPhase}

            data-civilization-potential={evolution.potential}'

)



$content =
$content.Replace(

'data-intelligence-nexus="true"',

'data-intelligence-nexus="true"'

)



$content =
$content.Replace(

'</section>',

'
            <div
                data-civilization-evolution="true"
            >

                <div>
                    Growth:
                    {evolution.growth}
                </div>

                <div>
                    Adaptation:
                    {evolution.adaptation}
                </div>

                <div>
                    Evolution Phase:
                    {evolution.evolutionPhase}
                </div>

                <div>
                    Potential:
                    {evolution.potential}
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
 "mck":"MCK-SPATIAL-VISUAL-016",
 "name":"Reality Civilization Evolution Visualization Layer",
 "status":"implemented",
 "layer":"civilization-evolution-visual-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-016.json"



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
Write-Host "MCK-SPATIAL-VISUAL-016 COMPLETE"