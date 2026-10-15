param(
    [ValidateSet("Audit", "Remove")]
    [string]$Mode = "Audit"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$decisionFile = Join-Path (Get-Location).Path `
    "docs/constitution/decisions/founder-decisions.json"

if (-not (Test-Path -LiteralPath $decisionFile -PathType Leaf)) {
    throw "Decision file not found: $decisionFile"
}

function Get-Value {
    param(
        [AllowNull()]
        [object]$Object,

        [Parameter(Mandatory = $true)]
        [string]$Name
    )

    if ($null -eq $Object) {
        return $null
    }

    $property = $Object.PSObject.Properties[$Name]

    if ($null -ne $property) {
        return $property.Value
    }

    return $null
}

# Read and validate the original JSON.
$raw = Get-Content -LiteralPath $decisionFile -Raw
$parsed = ConvertFrom-Json -InputObject $raw

if ($parsed -isnot [array]) {
    throw "Expected a JSON array. No changes made."
}

$records = $parsed

# Find inconsistent learning decisions.
$remove = @(
    foreach ($record in $records) {
        $recommendation = Get-Value $record "recommendation"
        $type = Get-Value $recommendation "type"

        if ($type -ne "LEARNING_PROPOSAL") {
            continue
        }

        $proposal = Get-Value $recommendation "proposal"
        $approval = Get-Value $recommendation "founderApproval"

        $status = Get-Value $record "status"
        $proposalStatus = Get-Value $proposal "status"
        $decision = Get-Value $approval "decision"

        $inconsistent = $false

        if ($status -eq "APPROVED") {
            $inconsistent = (
                $proposalStatus -ne "APPROVED" -or
                $decision -ne "APPROVED"
            )
        }
        elseif ($status -eq "REJECTED") {
            $inconsistent = (
                $proposalStatus -ne "REJECTED" -or
                $decision -ne "REJECTED"
            )
        }

        if ($inconsistent) {
            $record
        }
    }
)

Write-Host ""
Write-Host "=== FOUNDER DECISIONS AUDIT ==="
Write-Host "Total records: $($records.Count)"
Write-Host "Inconsistent records: $($remove.Count)"
Write-Host "Mode: $Mode"
Write-Host ""

$remove |
    ForEach-Object {
        $recommendation = Get-Value $_ "recommendation"
        $proposal = Get-Value $recommendation "proposal"
        $approval = Get-Value $recommendation "founderApproval"

        [PSCustomObject]@{
            DecisionId    = Get-Value $_ "id"
            Status        = Get-Value $_ "status"
            ProposalId    = Get-Value $proposal "id"
            ProposalStatus = Get-Value $proposal "status"
            FounderDecision = Get-Value $approval "decision"
        }
    } |
    Format-Table -AutoSize

if ($Mode -eq "Audit") {
    Write-Host "Audit only. No changes made."
    exit 0
}

if ($remove.Count -eq 0) {
    Write-Host "No inconsistent records found. Nothing to remove."
    exit 0
}

Write-Host ""
Write-Host "WARNING: This operation removes records from the active JSON file."
Write-Host "A backup and an archive of removed records will be created."
Write-Host ""

$answer = Read-Host "Type REMOVE to confirm"

if ([string]::IsNullOrWhiteSpace($answer) -or
    $answer.Trim() -cne "REMOVE") {
    Write-Host "Cancelled. No changes made."
    exit 0
}

# Prepare backup and archive paths.
$backupDir = Join-Path (Get-Location).Path `
    "backups/founder-decisions-cleanup"

New-Item -ItemType Directory -Path $backupDir -Force |
    Out-Null

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"

$backup = Join-Path $backupDir `
    "founder-decisions-$stamp.json"

$archive = Join-Path $backupDir `
    "removed-decisions-$stamp.json"

$temp = "$decisionFile.$stamp.tmp"

# Build the retained records by decision ID.
$removeIds = @(
    foreach ($record in $remove) {
        Get-Value $record "id"
    }
)

$keep = @(
    foreach ($record in $records) {
        $id = Get-Value $record "id"

        if ($id -notin $removeIds) {
            $record
        }
    }
)

# Preserve the original file before writing anything.
Copy-Item -LiteralPath $decisionFile -Destination $backup

$encoding = New-Object System.Text.UTF8Encoding($false)

try {
    # Archive removed records.
    $archiveJson = ConvertTo-Json `
        -InputObject @($remove) `
        -Depth 100

    [System.IO.File]::WriteAllText(
        $archive,
        $archiveJson,
        $encoding
    )

    # Write retained records to a temporary file.
    $keepJson = ConvertTo-Json `
        -InputObject @($keep) `
        -Depth 100

    [System.IO.File]::WriteAllText(
        $temp,
        $keepJson,
        $encoding
    )

    # Verify the temporary JSON can be parsed.
    $tempRaw = Get-Content -LiteralPath $temp -Raw
    $verified = ConvertFrom-Json -InputObject $tempRaw

    if ($verified -isnot [array]) {
        throw "Validation failed: output is not a JSON array."
    }

    if ($verified.Count -ne $keep.Count) {
        throw "Validation failed: retained record count mismatch."
    }

    # Verify the backup matches the original byte-for-byte.
    $originalHash = (
        Get-FileHash -LiteralPath $decisionFile -Algorithm SHA256
    ).Hash

    $backupHash = (
        Get-FileHash -LiteralPath $backup -Algorithm SHA256
    ).Hash

    if ($originalHash -ne $backupHash) {
        throw "Backup verification failed. Original file was not replaced."
    }

    # Recheck that the original has not changed since backup.
    $currentHash = (
        Get-FileHash -LiteralPath $decisionFile -Algorithm SHA256
    ).Hash

    if ($currentHash -ne $originalHash) {
        throw "Source changed during cleanup. Original file was not replaced."
    }

    # Replace the original only after all checks pass.
    Move-Item -LiteralPath $temp -Destination $decisionFile -Force

    Write-Host ""
    Write-Host "=== CLEANUP COMPLETE ==="
    Write-Host "Original records: $($records.Count)"
    Write-Host "Removed records: $($remove.Count)"
    Write-Host "Remaining records: $($keep.Count)"
    Write-Host "Backup: $backup"
    Write-Host "Archive: $archive"
}
catch {
    if (Test-Path -LiteralPath $temp) {
        Remove-Item -LiteralPath $temp -Force
    }

    throw
}
