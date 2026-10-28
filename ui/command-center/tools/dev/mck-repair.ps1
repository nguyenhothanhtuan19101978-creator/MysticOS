param(
    [switch]$DryRun
)

Write-Host ""
Write-Host "============================="
Write-Host "MCK REPAIR ENGINE v1.0"
Write-Host "============================="
Write-Host ""

Write-Host "[SCAN] Repository Artifacts"

$patterns = @(
    "*.tmp",
    "*.bak"
)

$artifacts = Get-ChildItem `
    -Path "." `
    -Recurse `
    -File `
    -Include $patterns `
    -ErrorAction SilentlyContinue


if ($artifacts.Count -eq 0) {

    Write-Host "[PASS] No Repair Needed"

}
else {

    Write-Host ""
    Write-Host "[FOUND]"

    foreach ($item in $artifacts) {

        Write-Host $item.FullName

    }


    if ($DryRun) {

        Write-Host ""
        Write-Host "[MODE] Dry Run"

    }
    else {

        Write-Host ""
        Write-Host "[ACTION] Removing Temporary Artifacts"

        foreach ($item in $artifacts) {

            Remove-Item `
                $item.FullName `
                -Force

            Write-Host "[REMOVED]"
            Write-Host $item.FullName
        }

    }
}


Write-Host ""
Write-Host "============================="
Write-Host "MCK REPAIR COMPLETE"
Write-Host "============================="