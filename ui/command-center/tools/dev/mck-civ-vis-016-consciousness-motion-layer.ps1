Write-Host "🏛 MCK-CIV-VIS-016 Civilization Dynamic Light Motion Layer"


$root="src/ui/civilization/consciousness"


New-Item `
-ItemType Directory `
-Force `
$root | Out-Null


New-Item `
-ItemType Directory `
-Force `
"$root/tests" | Out-Null


Write-Host "✅ Consciousness layer structure created"