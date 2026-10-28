# =====================================================
# MCK-AUTO-011.2
# Generator Materialization Engine
# =====================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "[MCK-AUTO-011.2] Materialization Engine START" `
-ForegroundColor Cyan


$RegistryPath =
".\tools\dev\mck-generator-registry.json"


if(!(Test-Path $RegistryPath)){

    throw "Generator registry missing"

}


$Registry =
Get-Content $RegistryPath |
ConvertFrom-Json



$Evidence = @{
    
    milestone =
    "MCK-AUTO-011.2"

    timestamp =
    (Get-Date).ToString()

    generators = @()

}



foreach($generator in $Registry.generators){


    Write-Host ""
    Write-Host "[CHECK] $($generator.id)"


    $ScriptPath =
    ".\tools\dev\" +
    $generator.script



    $Result = @{}


    if(Test-Path $ScriptPath){


        Write-Host "[FOUND] $ScriptPath" `
        -ForegroundColor Green


        $Result.status =
        "AVAILABLE"


        $Result.idempotent =
        $generator.idempotent


    }
    else{


        Write-Host "[MISSING] $ScriptPath" `
        -ForegroundColor Red


        $Result.status =
        "MISSING"


    }


    $Result.id =
    $generator.id


    $Evidence.generators +=
    $Result


}



$Evidence |
ConvertTo-Json -Depth 5 |
Set-Content `
".\tools\dev\mck-generator-engine-evidence.json"



Write-Host ""

Write-Host "[EVIDENCE] Generated" `
-ForegroundColor Yellow


Write-Host ""

Write-Host "[MCK-AUTO-011.2] COMPLETE" `
-ForegroundColor Green