Write-Host "🏛 MCK-CIV-VIS-019 Civilization Intelligence Constellation Nexus"


$root="src/ui/civilization/constellation"


New-Item `
-ItemType Directory `
-Force `
$root | Out-Null


New-Item `
-ItemType Directory `
-Force `
"$root/tests" | Out-Null


Write-Host "✅ Intelligence Constellation structure created"