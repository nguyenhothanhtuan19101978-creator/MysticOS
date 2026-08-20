Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-002-B"
Write-Host "Mystic Eye File Content Observation Bridge"
Write-Host "================================="


Write-Host ""
Write-Host "Running TypeScript guard..."


npx tsc -b --pretty false


if($LASTEXITCODE -ne 0)
{

    Write-Host ""
    Write-Host "FAILED - TypeScript regression detected"

    exit 1

}



Write-Host ""
Write-Host "Running observation tests..."


$tests =
"src/core/reality/observation"



if(Test-Path $tests)
{

    npx vitest run $tests


    if($LASTEXITCODE -ne 0)
    {

        Write-Host ""
        Write-Host "FAILED - Observation regression"

        exit 1

    }

}
else
{

    Write-Host "INFO - Observation tests not found"

}



Write-Host ""
Write-Host "Running build..."


npm run build


if($LASTEXITCODE -ne 0)
{

    Write-Host ""
    Write-Host "FAILED - Build regression"

    exit 1

}



Write-Host ""
Write-Host "================================="
Write-Host "PASS - MCK-TEMPLE-EYE-002-B"
Write-Host "================================="