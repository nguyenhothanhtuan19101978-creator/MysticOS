Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-005"
Write-Host " Source Code Perception Layer"
Write-Host "======================================"
Write-Host ""


$files=@(

"src/core/intelligence/code-vision/reader/SourceFileContext.ts",

"src/core/intelligence/code-vision/reader/CodeSymbol.ts",

"src/core/intelligence/code-vision/reader/CodeMeaning.ts",

"src/core/intelligence/code-vision/reader/CodeReadingSession.ts",

"src/core/intelligence/code-vision/reader/SourceCodeReader.ts",

"src/core/intelligence/code-vision/reader/index.ts"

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

Write-Host "Running Source Reader Test"

npx vitest run `
src/core/intelligence/code-vision/tests/SourceCodeReader.test.ts



Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-005 COMPLETE"