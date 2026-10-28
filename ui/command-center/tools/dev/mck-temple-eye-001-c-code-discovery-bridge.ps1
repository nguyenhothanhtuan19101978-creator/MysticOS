# =========================================================
# MCK-TEMPLE-EYE-001-C
# Mystic Eye Code Discovery Bridge
#
# Guard Pipeline:
#
# 1. TypeScript validation
# 2. Observation test validation
# 3. Production build validation
#
# Eye observes.
# Brain decides.
# =========================================================


Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-001-C"
Write-Host "Mystic Eye Code Discovery Bridge"
Write-Host "================================="
Write-Host ""



# =========================================================
# ROOT
# =========================================================

$Root =
Get-Location


Set-Location $Root



# =========================================================
# TYPESCRIPT GUARD
# =========================================================

Write-Host "Running TypeScript guard..."

npx tsc -b --pretty false


if($LASTEXITCODE -ne 0)
{
    Write-Host ""
    Write-Host "FAILED - TypeScript regression detected"
    exit 1
}


Write-Host "PASS - TypeScript"
Write-Host ""



# =========================================================
# OBSERVATION TEST GUARD
# =========================================================


$ObservationPath =
"src/core/reality/observation"



Write-Host "Checking observation tests..."



$ObservationTests =
Get-ChildItem `
    -Path $ObservationPath `
    -Recurse `
    -File `
    -ErrorAction SilentlyContinue |
Where-Object {
    $_.Name -match "\.(test|spec)\."
}



if(
    ($null -eq $ObservationTests) -or
    ($ObservationTests.Count -eq 0)
)
{

    Write-Host ""
    Write-Host "INFO - No observation tests yet"
    Write-Host "PASS - Test gate deferred"

}
else
{

    Write-Host ""
    Write-Host "Running observation tests..."

    npx vitest run $ObservationPath


    if($LASTEXITCODE -ne 0)
    {

        Write-Host ""
        Write-Host "FAILED - Observation regression"
        exit 1

    }


    Write-Host ""
    Write-Host "PASS - Observation tests"

}



Write-Host ""



# =========================================================
# BUILD GUARD
# =========================================================


Write-Host "Running production build..."

npm run build



if($LASTEXITCODE -ne 0)
{

    Write-Host ""
    Write-Host "FAILED - Build regression"
    exit 1

}



Write-Host ""
Write-Host "PASS - Production build"



# =========================================================
# FINAL
# =========================================================


Write-Host ""
Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-001-C PASSED"
Write-Host "================================="