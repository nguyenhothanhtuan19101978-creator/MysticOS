Write-Host "🏛 MCK-CIV-VIS-015 Living Civilization Chamber"

$root="src/ui/civilization/chamber"

New-Item -ItemType Directory -Force $root | Out-Null
New-Item -ItemType Directory -Force "$root/tests" | Out-Null

Write-Host "Civilization Chamber structure created"