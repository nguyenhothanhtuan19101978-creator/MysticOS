<#
MCK-UI-REALITY-012
MysticOS Visual Reality Validation

Purpose:
Validate MysticOS visual composition layers.

Checks:
- World Composition exists
- Reality 3D layer exists
- Spatial World layer exists
- Visual Identity layer exists
- Temple Core layer exists
- Founder references exist

MUST NOT:
- modify source code
- auto repair layout
- change runtime behavior
#>


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-UI-REALITY-012"
Write-Host " MysticOS Visual Reality Validation"
Write-Host "=============================================="
Write-Host ""



$world =
"src/ui/mystic-space/layout/MysticOSWorldComposition.tsx"



$identity =
"src/ui/mystic-space/identity/MysticOSVisualIdentityComposition.tsx"



$founder =
"src/ui/mystic-space/founder"



$errors = 0



function Test-PathSafe(
    $path,
    $name
){

    if(Test-Path $path){

        Write-Host "[PASS] $name"

    }
    else{

        Write-Host "[FAIL] $name"

        $script:errors++

    }

}



Write-Host ""
Write-Host "Checking composition files..."
Write-Host ""



Test-PathSafe `
    $world `
    "MysticOS World Composition"



Test-PathSafe `
    $identity `
    "Visual Identity Layer"



Test-PathSafe `
    $founder `
    "Founder Space"



Write-Host ""
Write-Host "Checking runtime layers..."
Write-Host ""



if(Test-Path $world){


$content =
Get-Content $world -Raw



$layers = @(

    @{
        name="Reality 3D Layer"
        pattern="MysticReality3DRenderer"
    },

    @{
        name="Spatial World Layer"
        pattern="MysticOSSpatialRegion"
    },

    @{
        name="Visual Identity Layer"
        pattern="MysticOSVisualIdentityComposition"
    },

    @{
        name="Temple Core Layer"
        pattern="TempleShell"
    },

    @{
        name="Founder Zone Reference"
        pattern="Founder"
    }

)



foreach($layer in $layers){


    if(
        $content -match $layer.pattern
    ){

        Write-Host "[PASS] $($layer.name)"

    }
    else{

        Write-Host "[FAIL] $($layer.name)"

        $errors++

    }


}



}



Write-Host ""
Write-Host "=============================================="



if($errors -eq 0){

    Write-Host "MCK-UI-REALITY-012 PASS"
    Write-Host "MysticOS visual composition healthy"

}
else{

    Write-Host "MCK-UI-REALITY-012 WARNING"
    Write-Host "$errors issue(s) detected"

}



Write-Host "=============================================="
Write-Host ""