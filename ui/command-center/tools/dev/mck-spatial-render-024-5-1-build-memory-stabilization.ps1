Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-024.5.1 ==="
Write-Host "Build Memory Stabilization Gate"
Write-Host ""


Write-Host "[1/5] Checking Node Memory Configuration"


$env:NODE_OPTIONS="--max-old-space-size=4096"


Write-Host "NODE_OPTIONS:"
Write-Host $env:NODE_OPTIONS



Write-Host ""
Write-Host "[2/5] Cleaning Build Cache"



if(Test-Path "dist"){
    Remove-Item dist -Recurse -Force
}


if(Test-Path "node_modules/.vite"){
    Remove-Item `
    "node_modules/.vite" `
    -Recurse `
    -Force
}



Write-Host ""
Write-Host "[3/5] TypeScript Memory Validation"


npx tsc -b --pretty false


if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "TSC FAILED"
    exit 1

}



Write-Host ""
Write-Host "[4/5] Vite Production Build"


npm run build


if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "BUILD FAILED"
    exit 1

}



Write-Host ""
Write-Host "[5/5] Memory Gate Evidence"



$evidence = @{
    
    milestone =
    "MCK-SPATIAL-RENDER-024.5.1"

    purpose =
    "Build Memory Stabilization Gate"

    nodeOptions =
    $env:NODE_OPTIONS

    status =
    "GREEN"

    timestamp =
    (Get-Date).ToString()

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-build-memory-evidence.json" `
-Encoding utf8



Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-024.5.1 COMPLETE ==="
Write-Host ""