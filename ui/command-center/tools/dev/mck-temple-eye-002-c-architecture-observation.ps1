Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-002-C"
Write-Host "Mystic Eye Architecture Observation Bridge"
Write-Host "================================="



Write-Host ""
Write-Host "Running TypeScript guard..."


npx tsc -b --pretty false


if($LASTEXITCODE -ne 0)
{

    Write-Host "FAILED - TypeScript regression"

    exit 1

}



Write-Host ""
Write-Host "Running observation tests..."


npx vitest run src/core/reality/observation


if($LASTEXITCODE -ne 0)
{

    Write-Host "FAILED - Observation regression"

    exit 1

}



Write-Host ""
Write-Host "Running build..."


npm run build


if($LASTEXITCODE -ne 0)
{

    Write-Host "FAILED - Build regression"

    exit 1

}



Write-Host ""
Write-Host "================================="
Write-Host "PASS - MCK-TEMPLE-EYE-002-C"
Write-Host "================================="