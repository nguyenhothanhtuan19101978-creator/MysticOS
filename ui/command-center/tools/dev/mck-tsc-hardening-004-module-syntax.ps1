Write-Host ""
Write-Host "=== MCK-FOUNDER-EXPERIENCE-005.2-TSC-HARDENING-PASS-4 ==="
Write-Host "Module Syntax Cleanup"
Write-Host ""

$root = Resolve-Path "src"


Get-ChildItem `
$root `
-Recurse `
-Include *.ts,*.tsx |
ForEach-Object {

$file = $_.FullName

$content = Get-Content $file -Raw

$updated = $content


# import mixed type cleanup
$updated = $updated -replace `
'import \{\s*([^}]+)\}\s*from', `
'import type { $1 } from'


# export type cleanup for barrel files
if($file -match "index\.ts$"){

$updated = $updated -replace `
'export \{\s*([^}]+)\}\s*from', `
'export type { $1 } from'

}


# special rollback runtime classes
$updated = $updated -replace `
'import type \{\s*(Founder[A-Za-z0-9_]+)\s*\}', `
'import { $1 }'


if($updated -ne $content){

Set-Content `
-Path $file `
-Value $updated `
-Encoding UTF8

Write-Host "[UPDATED] $file"

}

}


Write-Host ""
Write-Host "=== PASS 4 COMPLETE ==="
Write-Host ""

npm run build