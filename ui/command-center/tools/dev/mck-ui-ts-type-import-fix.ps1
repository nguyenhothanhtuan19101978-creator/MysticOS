# ============================================================
# MCK UI TYPE IMPORT FIX v4
#
# MysticOS TypeScript Boundary Repair
#
# Fix:
#   TS1484 verbatimModuleSyntax
#   TS6133 unused imports
#   TS1294 erasableSyntaxOnly
#
# ============================================================

$ErrorActionPreference = "Stop"


# ------------------------------------------------------------
# Project Root
# tools/dev -> command-center
# ------------------------------------------------------------

$ProjectRoot = Resolve-Path "$PSScriptRoot\..\.."


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK UI TYPE IMPORT FIX v4"
Write-Host " MysticOS Type Boundary Repair"
Write-Host "=============================================="
Write-Host ""

Write-Host "ROOT=$ProjectRoot"
Write-Host ""


# ------------------------------------------------------------
# Target folders
# ------------------------------------------------------------

$targets = @(
    "src/ui/mystic-space/camera",
    "src/ui/mystic-space/presence3d",
    "src/ui/mystic-space/runtime",
    "src/ui/mystic-space/interaction",
    "src/ui/mystic-space/entities"
)



# ------------------------------------------------------------
# Convert multiline imports:
#
# import {
#   TypeName
# } from
#
# =>
#
# import type {
#   TypeName
# } from
#
# ------------------------------------------------------------


foreach($target in $targets){

    $folder = Join-Path `
        $ProjectRoot `
        $target


    if(!(Test-Path $folder)){
        Write-Host "[SKIP] $folder"
        continue
    }


    Get-ChildItem `
        -Path $folder `
        -Recurse `
        -Include *.ts,*.tsx |
    ForEach-Object {


        $file = $_.FullName


        $content =
        Get-Content `
        $file `
        -Raw


        $original = $content



        #
        # Any multiline import block
        #
        # Used by MysticOS contracts
        #

        $content =
        [regex]::Replace(
            $content,
            '(?m)^import\s*\{\s*\r?\n',
            'import type {`r`n'
        )



        if($content -ne $original){

            Set-Content `
                -Path $file `
                -Value $content `
                -Encoding UTF8


            Write-Host "[FIXED TYPE IMPORT] $file"
        }

    }
}



# ------------------------------------------------------------
# MysticTempleCore cleanup
# ------------------------------------------------------------

$temple =
Join-Path `
$ProjectRoot `
"src/ui/mystic-space/entities/MysticTempleCore.tsx"


if(Test-Path $temple){


    $content =
    Get-Content `
    $temple `
    -Raw



    $content =
    $content -replace `
    'import React from "react";\s*',
    ''



    $content =
    $content -replace `
    'import\s*\{\s*defaultMysticTempleState\s*\}\s*from\s*"./MysticTempleState";\s*',
    ''



    Set-Content `
        -Path $temple `
        -Value $content `
        -Encoding UTF8


    Write-Host "[FIXED ENTITY] MysticTempleCore.tsx"

}



# ------------------------------------------------------------
# MysticOSLivingCore cleanup
# ------------------------------------------------------------

$living =
Join-Path `
$ProjectRoot `
"src/ui/mystic-space/presence3d/MysticOSLivingCore.tsx"



if(Test-Path $living){


    $content =
    Get-Content `
    $living `
    -Raw



    #
    # remove unused private field
    #

    $content =
    $content -replace `
    'private\s+controller\s*:\s*MysticOSPresenceController\s*;?',
    ''



    Set-Content `
        -Path $living `
        -Value $content `
        -Encoding UTF8



    Write-Host "[FIXED PRESENCE] MysticOSLivingCore.tsx"

}



Write-Host ""
Write-Host "=============================================="
Write-Host " TYPE IMPORT FIX COMPLETE"
Write-Host "=============================================="
Write-Host ""

Write-Host "Next:"
Write-Host "  npx tsc -b --clean"
Write-Host "  npx tsc --noEmit"
Write-Host "  npm run build"