Write-Host ""
Write-Host "============================================"
Write-Host "MCK-CONSCIOUSNESS-127.34"
Write-Host "THÁNH ĐIỆN Presence Automation Deployment"
Write-Host "============================================"
Write-Host ""


$ErrorActionPreference = "Stop"


$root =
Get-Location


Write-Host "[1] Checking project root..."

if (!(Test-Path "package.json")) {
    throw "Not command-center root"
}


Write-Host "[PASS] Project root detected"



Write-Host ""
Write-Host "[2] Checking THÁNH ĐIỆN identity surfaces"



$requiredFiles = @(

"src/ui/civilization/identity/ThanhDienIdentitySurface.tsx",

"src/ui/civilization/identity/ThanhDienIdentityLabel.ts",

"src/ui/civilization/avatar/CivilizationAvatarPresence.tsx",

"src/ui/civilization/avatar/ThanhDienConsciousnessAura.ts",

"src/ui/civilization/avatar/ThanhDienConsciousnessAuraSurface.tsx",

"src/ui/civilization/spatial/MysticOSCivilizationViewport.tsx"

)



foreach($file in $requiredFiles){

    if(Test-Path $file){

        Write-Host "[FOUND] $file"

    }
    else{

        throw "Missing: $file"

    }

}



Write-Host ""
Write-Host "[3] Running TypeScript validation"

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

    throw "TypeScript validation failed"

}


Write-Host "[PASS] TypeScript"



Write-Host ""
Write-Host "[4] Production build"


npm run build


if($LASTEXITCODE -ne 0){

    throw "Build failed"

}


Write-Host "[PASS] Production build"



Write-Host ""
Write-Host "[5] Git evidence"


git status


Write-Host ""
Write-Host "============================================"
Write-Host "MCK-CONSCIOUSNESS-127.34 READY"
Write-Host "THÁNH ĐIỆN Presence Layer operational"
Write-Host "============================================"
