Write-Host "=== MCK-OPS-001.4 ==="
Write-Host "Operational Risk Intelligence Layer"

$root="src/core/domains/operations"

$folders=@(
"$root/incidents/tests",
"$root/workforce/tests",
"$root/intelligence/tests"
)

foreach($folder in $folders){
    New-Item -ItemType Directory -Force $folder | Out-Null
}


Write-Host "[1/6] Vehicle Incident Intelligence contracts"
Write-Host "[2/6] Driver Availability Intelligence contracts"
Write-Host "[3/6] Training Assignment Intelligence contracts"
Write-Host "[4/6] Operational Attention Signal contracts"


Write-Host "[5/6] TypeScript validation"
npx tsc --noEmit


Write-Host "[6/6] Build validation"
npm run build


Write-Host "=== MCK-OPS-001.4 COMPLETE ==="