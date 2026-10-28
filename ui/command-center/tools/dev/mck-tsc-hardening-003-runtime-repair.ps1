Write-Host ""
Write-Host "=== MCK-FOUNDER-EXPERIENCE-005.2-TSC-HARDENING-PASS-3 ==="
Write-Host "Runtime Reference Repair"
Write-Host ""

$root = Resolve-Path "."

$targets = @(
"src/core/founder/continuity",
"src/experience/founder-command-surface"
)


foreach($target in $targets){

    Get-ChildItem `
        "$root\$target" `
        -Recurse `
        -Include *.ts,*.tsx `
        | ForEach-Object {

            $file = $_.FullName

            $content = Get-Content $file -Raw

            $updated = $content


            # remove broken this.this
            $updated = $updated -replace "this\.this\.", "this."


            # remove duplicated assignments inside methods
            $updated = $updated -replace `
            "\r?\n\s*this\.runtime\s*=\s*runtime;\s*", "`r`n"


            $updated = $updated -replace `
            "\r?\n\s*this\.bridge\s*=\s*bridge;\s*", "`r`n"


            $updated = $updated -replace `
            "\r?\n\s*this\.state\s*=\s*state;\s*", "`r`n"


            if($updated -ne $content){

                Set-Content `
                -Path $file `
                -Value $updated `
                -Encoding UTF8

                Write-Host "[UPDATED] $file"
            }

        }
}


Write-Host ""
Write-Host "=== PASS 3 COMPLETE ==="
Write-Host ""

npm run build