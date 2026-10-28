$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-017 ==="
Write-Host "Reality Civilization Memory Visualization Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/living-scene/memory",
"src/ui/mystic-space/living-scene/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

    New-Item `
    -ItemType Directory `
    -Force `
    $dir | Out-Null

}



Write-Host "[1/7] Memory Contract"



@'
export interface MysticCivilizationMemoryState {

    historicalMemory:number;

    experienceMemory:number;

    knowledgeContinuity:number;

    evolutionRecords:number;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/contracts/MysticCivilizationMemoryState.ts"



Write-Host "[2/7] Memory Runtime Engine"



@'
export class MysticCivilizationMemoryEngine {


generate(){


return {


historicalMemory:0.86,


experienceMemory:0.79,


knowledgeContinuity:0.91,


evolutionRecords:0.73,


timestamp:Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/living-scene/memory/MysticCivilizationMemoryEngine.ts"



Write-Host "[3/7] Renderer Integration"



$renderer =
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"



$content =
Get-Content $renderer -Raw



$content =
$content.Replace(

'import {
    MysticCivilizationEvolutionEngine
} from "../evolution/MysticCivilizationEvolutionEngine";',

'import {
    MysticCivilizationEvolutionEngine
} from "../evolution/MysticCivilizationEvolutionEngine";


import {
    MysticCivilizationMemoryEngine
} from "../memory/MysticCivilizationMemoryEngine";'

)



$content =
$content.Replace(

'const evolution =
        new MysticCivilizationEvolutionEngine()
        .generate();',

'const evolution =
        new MysticCivilizationEvolutionEngine()
        .generate();


    const memory =
        new MysticCivilizationMemoryEngine()
        .generate();'

)



$content =
$content.Replace(

'data-civilization-potential={evolution.potential}',

'data-civilization-potential={evolution.potential}

            data-historical-memory={memory.historicalMemory}

            data-experience-memory={memory.experienceMemory}

            data-knowledge-continuity={memory.knowledgeContinuity}

            data-evolution-records={memory.evolutionRecords}'

)



$content =
$content.Replace(

'</section>',

'
            <div
                data-civilization-memory="true"
            >

                <div>
                    Historical Memory:
                    {memory.historicalMemory}
                </div>

                <div>
                    Experience Memory:
                    {memory.experienceMemory}
                </div>

                <div>
                    Knowledge Continuity:
                    {memory.knowledgeContinuity}
                </div>

                <div>
                    Evolution Records:
                    {memory.evolutionRecords}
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
 "mck":"MCK-SPATIAL-VISUAL-017",
 "name":"Reality Civilization Memory Visualization Layer",
 "status":"implemented",
 "layer":"civilization-memory-visual-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-017.json"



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
Write-Host "MCK-SPATIAL-VISUAL-017 COMPLETE"