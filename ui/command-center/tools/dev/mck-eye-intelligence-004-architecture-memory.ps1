Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-004"
Write-Host " Architecture Memory"
Write-Host " Evolution Loop"
Write-Host "======================================"
Write-Host ""


$files=@(

"src/core/intelligence/code-vision/memory/ArchitecturePattern.ts",

"src/core/intelligence/code-vision/memory/ArchitectureMemoryRecord.ts",

"src/core/intelligence/code-vision/memory/ArchitectureMemoryStore.ts",

"src/core/intelligence/code-vision/memory/ArchitectureEvolutionEngine.ts",

"src/core/intelligence/code-vision/memory/index.ts"

)



foreach($file in $files)
{

if(Test-Path $file)
{
Write-Host "[FOUND] $file"
}
else
{
Write-Host "[MISSING] $file"
}

}



Write-Host ""

Write-Host "TypeScript validation"

npx tsc --noEmit



Write-Host ""

Write-Host "Running Architecture Memory Tests"

npx vitest run `
src/core/intelligence/code-vision/tests/ArchitectureMemoryStore.test.ts



Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-004 COMPLETE"