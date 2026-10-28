$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-011.1 ==="
Write-Host "Add Reality Spatial Zone Contract"
Write-Host ""

$file =
"src/ui/mystic-space/reality/SpatialWorldNode.tsx"


Copy-Item `
$file `
"$file.mck011.backup" `
-Force


$content =
Get-Content `
$file `
-Raw


$content =
$content.Replace(
'| "command";',
'| "command"
    | "reality";'
)


Set-Content `
$file `
$content


@"
{
 "mck":"MCK-SPATIAL-VISUAL-011.1",
 "name":"Reality Spatial Zone Contract",
 "status":"implemented",
 "target":"SpatialWorldNode"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-011-1.json"



Write-Host ""
Write-Host "=== VALIDATION ==="

npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-011.1 COMPLETE"