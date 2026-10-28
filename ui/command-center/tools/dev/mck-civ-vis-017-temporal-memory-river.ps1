Write-Host "🏛 MCK-CIV-VIS-017 Civilization Temporal Memory River"


$root="src/ui/civilization/memory"


New-Item `
-ItemType Directory `
-Force `
$root | Out-Null


New-Item `
-ItemType Directory `
-Force `
"$root/tests" | Out-Null


Write-Host "✅ Temporal Memory River structure created"