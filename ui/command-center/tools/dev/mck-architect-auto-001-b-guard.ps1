# =========================================================
# MCK-ARCHITECT-AUTO-001-B
#
# Architect Guard Pipeline
#
# Responsibilities:
# - TypeScript regression protection
# - Architecture regression protection
# - Missing automation detection
# - Architect recommendation generation
#
# Rule:
#   FAIL  = existing regression
#   WARN  = missing capability
#   PASS  = stable
#
# =========================================================


$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-AUTO-001-B"
Write-Host "Architect Guard Pipeline"
Write-Host "================================="
Write-Host ""



$Root =
Resolve-Path (
    Join-Path `
    $PSScriptRoot `
    "..\.."
)


Set-Location $Root



# =========================================================
# TYPESCRIPT GUARD
# =========================================================


Write-Host "Running TypeScript guard..."
Write-Host ""


npx tsc -b --pretty false


if ($LASTEXITCODE -ne 0)
{

    Write-Host ""
    Write-Host "FAILED - TypeScript regression detected"
    exit 1

}


Write-Host "PASS - TypeScript"
Write-Host ""



# =========================================================
# ARCHITECTURE TEST DISCOVERY
# =========================================================


Write-Host "Running architecture tests..."
Write-Host ""


$ArchitecturePath =
"src/core/architecture"



if (!(Test-Path $ArchitecturePath))
{

    Write-Host ""
    Write-Host "WARN - Architecture domain not created yet"
    Write-Host ""

    $ArchitectureTests = @()

}
else
{

    $ArchitectureTests =
    Get-ChildItem `
        -Path $ArchitecturePath `
        -Recurse `
        -File `
        -Include `
        *.test.ts,
        *.test.tsx,
        *.spec.ts,
        *.spec.tsx

}




# =========================================================
# NO TEST HANDLING
# =========================================================


if ($null -eq $ArchitectureTests -or $ArchitectureTests.Count -eq 0)
{

    Write-Host ""
    Write-Host "WARN - No architecture tests found"
    Write-Host "Architect recommendation generated"
    Write-Host ""


    $Recommendation = @"

=================================================
MCK-ARCHITECT-AUTO-001-B

ARCHITECT OBSERVATION REPORT
=================================================

Detected:

No architecture regression tests.

Current state:

Architecture validation capability missing.

Architect recommendations:

1. Create architecture test boundary:

src/core/architecture/__tests__


2. Add:

- Architecture contract validator
- Dependency boundary scanner
- Drift detection guard
- Module ownership validator


3. Automation candidate:

tools/dev/mck-architect-test-generator.ps1


Status:

DEFERRED

Reason:

Missing capability is not regression.

=================================================

"@


    $RecommendationFile =
    Join-Path `
    $Root `
    "mck-architect-recommendation.txt"



    $Recommendation |
        Out-File `
        $RecommendationFile `
        -Encoding utf8



    Write-Host "PASS - Architect Guard Pipeline"
    Write-Host ""

    exit 0

}





# =========================================================
# RUN EXISTING TESTS
# =========================================================


Write-Host "Architecture tests detected:"
Write-Host ""


$ArchitectureTests |
ForEach-Object {
    Write-Host $_.FullName
}


Write-Host ""



npx vitest run src/core/architecture



if ($LASTEXITCODE -ne 0)
{

    Write-Host ""
    Write-Host "FAILED - Architecture regression"
    exit 1

}



# =========================================================
# FINAL
# =========================================================


Write-Host ""
Write-Host "================================="
Write-Host "PASS - MCK-ARCHITECT-AUTO-001-B"
Write-Host "Architect Guard Pipeline"
Write-Host "================================="
Write-Host ""

exit 0