$files = @(
"src/core/world/constitution/strategic-awareness/StrategicAwarenessIntelligenceEngine.ts",
"src/core/world/constitution/strategic-awareness/StrategicAwarenessRuntimeBindingAdapter.ts"
)


foreach($file in $files){

    Write-Host "Patching $file"

    (Get-Content $file -Raw) `
    -replace `
    'import \{',
    'import type {' |
    Set-Content $file -Encoding UTF8

}


Write-Host "MCK-126.6.6.4 BUILD PATCH COMPLETE"