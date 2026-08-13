$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-007.1 ==="
Write-Host "React useRef Stabilization"
Write-Host ""


$file =
"src/ui/mystic-space/render3d/animation/RealityAnimatedEntity.tsx"



$content =
Get-Content $file -Raw



$content =
$content.Replace(
'const ref =
useRef<any>();',
'const ref =
useRef<any>(null);'
)



Set-Content `
$file `
$content



Write-Host "[1/3] useRef fixed"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



Write-Host "[2/3] Build"



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[3/3] Architecture"



npx tsx tools/architecture/run.ts


if($LASTEXITCODE -ne 0){

throw "Architecture failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-007.1 COMPLETE"