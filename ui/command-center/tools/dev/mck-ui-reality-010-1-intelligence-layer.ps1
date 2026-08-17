# ==========================================================
# MCK-UI-REALITY-010.1
# Autonomous Command Intelligence Layer
# ==========================================================


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-UI-REALITY-010.1"
Write-Host " Autonomous Command Intelligence Layer"
Write-Host "=============================================="
Write-Host ""


$path =
"src\ui\command-center\surfaces"



$files = @(

"CommandIntelligenceContract.ts"

"CommandIntelligenceMapper.ts"

"CommandIntelligencePanel.tsx"

)



foreach($file in $files){

    $full =
    Join-Path $path $file


    if(Test-Path $full){

        Write-Host "EXISTS:" $full

    }
    else{

        New-Item `
            -ItemType File `
            -Path $full `
            -Force | Out-Null


        Write-Host "CREATED:" $full

    }

}


Write-Host ""
Write-Host "MCK-UI-REALITY-010.1 FOUNDATION COMPLETE"