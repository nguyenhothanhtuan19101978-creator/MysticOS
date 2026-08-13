$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-014.2 ==="
Write-Host "Feedback Surface Structure Normalization"
Write-Host ""


$renderer =
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"


Copy-Item `
$renderer `
"$renderer.mck0142.backup" `
-Force


$content =
Get-Content $renderer -Raw



Write-Host "[1/4] Detect JSX markers"


if(
$content -notmatch 'data-motion-state="true"'
){

throw "Motion state marker missing"

}


if(
$content -notmatch 'data-reality-feedback="true"'
){

throw "Reality feedback marker missing"

}



Write-Host "[2/4] Normalize nesting"



$content =
$content -replace (

'(<div\s*data-motion-state="true"[^>]*>\s*Motion:\s*\{motion\.intensity\})\s*(<div\s*data-reality-feedback="true">)',

'$1
            </div>


            $2'

)



Set-Content `
$renderer `
$content



Write-Host "[3/4] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-014.2",
 "name":"Feedback Surface Structure Normalization",
 "status":"implemented",
 "target":"MysticLivingSceneRenderer"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-014-2.json"



Write-Host "[4/4] Validation"



npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    throw "TypeScript failed"
}


npm run build

if($LASTEXITCODE -ne 0){
    throw "Build failed"
}


npx tsx tools/architecture/run.ts

if($LASTEXITCODE -ne 0){
    throw "Architecture failed"
}



Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-014.2 COMPLETE"