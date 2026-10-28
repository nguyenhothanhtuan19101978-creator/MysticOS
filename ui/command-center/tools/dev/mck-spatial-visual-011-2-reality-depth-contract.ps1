$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-011.2 ==="
Write-Host "Add Reality Zone Depth Runtime"
Write-Host ""


$file =
"src/ui/mystic-space/reality/SpatialWorldNode.tsx"


$content =
Get-Content $file -Raw


$content =
$content.Replace(
'command:80


};',
'command:80,


    reality:0


};'
)


Set-Content `
$file `
$content



@"
{
 "mck":"MCK-SPATIAL-VISUAL-011.2",
 "name":"Reality Zone Depth Runtime",
 "status":"implemented",
 "target":"SpatialWorldNode"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-011-2.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-011.2 COMPLETE"