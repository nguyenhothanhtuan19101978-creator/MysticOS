# ==========================================================
# MCK-UI-REALITY-009.6
# Constitution Decision Visualization Layer
# ==========================================================


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-UI-REALITY-009.6"
Write-Host " Constitution Decision Visualization Layer"
Write-Host "=============================================="
Write-Host ""



$surfacePath =
"src\ui\command-center\surfaces"



$files = @(

"ConstitutionDecisionContract.ts"

"ConstitutionDecisionMapper.ts"

"ConstitutionDecisionPanel.tsx"

)



foreach($file in $files){

    $path = Join-Path $surfacePath $file


    if(Test-Path $path){

        Write-Host "EXISTS:" $path

    }
    else{

        New-Item `
            -ItemType File `
            -Path $path `
            -Force | Out-Null


        Write-Host "CREATED:" $path

    }

}



Write-Host ""

Write-Host "MCK-UI-REALITY-009.6 FOUNDATION CREATED"

Write-Host ""