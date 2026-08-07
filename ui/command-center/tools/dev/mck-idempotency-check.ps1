# =====================================================
# MCK-AUTO-011.3
# Idempotency Guard Engine
# =====================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "[MCK-AUTO-011.3] Idempotency Guard START" `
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
    "MCK-AUTO-011.3"


    timestamp =
    (Get-Date).ToString()


    checks =
    @()

}



foreach($generator in $Registry.generators){


    Write-Host ""
    Write-Host "[CHECK] $($generator.id)"



    $ScriptPath =
    ".\tools\dev\" +
    $generator.script



    $Check = @{}


    $Check.id =
    $generator.id



    if(Test-Path $ScriptPath){


        Write-Host "[EXISTS] Artifact detected"


        Write-Host "[VERIFY] No overwrite required"


        $Check.status =
        "SAFE_EXISTING"


    }
    else{


        Write-Host "[MISSING] Artifact requires creation"


        $Check.status =
        "NEEDS_CREATE"


    }


    $Evidence.checks +=
    $Check


}



$Evidence |
ConvertTo-Json -Depth 5 |
Set-Content `
".\tools\dev\mck-idempotency-evidence.json"



Write-Host ""

Write-Host "[EVIDENCE] Generated" `
-ForegroundColor Yellow


Write-Host ""

Write-Host "[MCK-AUTO-011.3] COMPLETE" `
-ForegroundColor Green