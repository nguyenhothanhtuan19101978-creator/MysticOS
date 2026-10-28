Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-002-A"
Write-Host "Mystic Eye Observation Bus Connector"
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
Write-Host "Running observation validation..."


$files = @(
    "src/core/reality/observation/MysticEyeObservationBusContract.ts",
    "src/core/reality/observation/MysticEyeObservationBusConnector.ts"
)


foreach($file in $files)
{

    if(!(Test-Path $file))
    {
        Write-Host ""
        Write-Host "FAILED - Missing file:"
        Write-Host $file
        exit 1
    }

}



Write-Host ""
Write-Host "Running build guard..."

npm run build


if($LASTEXITCODE -ne 0)
{
    Write-Host ""
    Write-Host "FAILED - Build regression detected"
    exit 1
}



Write-Host ""
Write-Host "================================="
Write-Host "PASS - MCK-TEMPLE-EYE-002-A"
Write-Host "================================="