$ErrorActionPreference = "Stop"

$root = "src/core/intelligence/code-vision"

Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-002.5"
Write-Host "JSX SEMANTIC DEPENDENCY GRAPH REASONING"
Write-Host "BOOTSTRAP"
Write-Host "======================================"

$files = @(

    "$root/JSXSemanticDependencyGraph.ts",

    "$root/JSXSemanticDependencyGraphBuilder.ts",

    "$root/__tests__/JSXSemanticDependencyGraphBuilder.test.ts"

)


foreach($file in $files){

    $dir = Split-Path $file

    if(!(Test-Path $dir)){
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }

    if(!(Test-Path $file)){
        New-Item -ItemType File -Path $file -Force | Out-Null
        Write-Host "CREATED $file"
    }
    else{
        Write-Host "EXISTS  $file"
    }
}


Write-Host ""
Write-Host "[1/3] Files created"
Write-Host "[2/3] Waiting for implementation"
Write-Host "[3/3] Bootstrap complete"