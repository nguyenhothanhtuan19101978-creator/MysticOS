$File = "src/core/intelligence/code-vision/repair/RepairProposalCompatibility.ts"

Write-Host "=============================================="
Write-Host "MCK FAMILY A PASS7.12.1"
Write-Host "RepairProposal type-only import repair"
Write-Host "=============================================="


$content = Get-Content $File -Raw


$content = $content.Replace(
'import {
  RepairProposal,
} from "./RepairProposal";',
'import type {
  RepairProposal,
} from "./RepairProposal";'
)


Set-Content `
-Encoding UTF8 `
-Path $File `
-Value $content


Write-Host "patched:"
Write-Host $File


npx tsc -b --pretty false 2>&1 |
Tee-Object ".\family-a-pass7-12-1-type-import.txt"