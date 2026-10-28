Write-Host "🏛 MCK-CIV-VIS-018 Civilization Future Evolution Horizon"


$root="src/ui/civilization/evolution"


New-Item `
-ItemType Directory `
-Force `
$root | Out-Null


New-Item `
-ItemType Directory `
-Force `
"$root/tests" | Out-Null


Write-Host "✅ Evolution Horizon structure created"