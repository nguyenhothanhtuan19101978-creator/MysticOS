[CmdletBinding()]
param(
    [string]$MachineLabel = $env:COUNCIL_MACHINE
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$logPath = Join-Path $repoRoot 'docs\council\SESSION-LOG.md'

if ([string]::IsNullOrWhiteSpace($MachineLabel)) {
    $MachineLabel = $env:COMPUTERNAME
}

function Read-RequiredNote {
    param([string]$Prompt)
    $value = Read-Host $Prompt
    if ([string]::IsNullOrWhiteSpace($value)) {
        return 'Not recorded'
    }
    return $value.Trim()
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Git was not found on PATH. No handoff was written.'
}
if (-not (Test-Path -LiteralPath $logPath)) {
    throw ('Missing {0}; refusing to create a handoff in an unexpected location.' -f $logPath)
}

$branch = ((& git -C $repoRoot rev-parse --abbrev-ref HEAD 2>&1) -join ' ').Trim()
if ($LASTEXITCODE -ne 0) { throw 'Could not read current branch.' }
$commit = ((& git -C $repoRoot rev-parse HEAD 2>&1) -join ' ').Trim()
if ($LASTEXITCODE -ne 0) { throw 'Could not read current commit.' }
$statusLines = @(& git -C $repoRoot status --short 2>&1)
if ($LASTEXITCODE -ne 0) { throw 'Could not read working-tree state.' }
if ($statusLines.Count -eq 0) {
    $workingState = 'Clean at the time of capture'
} else {
    $workingState = ($statusLines -join '; ')
}

$nodeVersion = 'Not installed / not found'
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = ((& node --version 2>&1) -join ' ').Trim()
}
$npmVersion = 'Not installed / not found'
if (Get-Command npm -ErrorAction SilentlyContinue) {
    $npmVersion = ((& npm --version 2>&1) -join ' ').Trim()
}

Write-Host 'MysticOS Council - END OF SESSION' -ForegroundColor Green
Write-Host ('Repository: {0}' -f $repoRoot)
Write-Host ('Machine   : {0}' -f $MachineLabel)
Write-Host ('Branch    : {0}' -f $branch)
Write-Host ('Commit    : {0}' -f $commit)
Write-Host ('Git state : {0}' -f $workingState)
Write-Host ''
Write-Host 'Answer with concise factual notes. Do not mark a check passed unless it actually ran.'

$goal = Read-RequiredNote 'Session objective'
$completed = Read-RequiredNote 'What was completed (or None)'
$checks = Read-RequiredNote 'Commands/checks run and actual results (or Not run)'
$blocked = Read-RequiredNote 'Open issues, failures, or NOT VERIFIED items (or None known)'
$nextStep = Read-RequiredNote 'Exact first step for next session'
$notes = Read-RequiredNote 'Other notes (or None)'

$timestamp = Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz'
$entry = @"

---

## Session - $timestamp

- **Machine:** $MachineLabel
- **Repository:** $repoRoot
- **Branch:** $branch
- **Commit at capture:** $commit
- **Working tree at capture:** $workingState
- **PowerShell:** $($PSVersionTable.PSVersion)
- **Node.js:** $nodeVersion
- **npm:** $npmVersion
- **Objective:** $goal
- **Completed:** $completed
- **Checks and actual results:** $checks
- **Open issues / blocked / not verified:** $blocked
- **Next step:** $nextStep
- **Other notes:** $notes

> This entry records the state before this log append. Review the Git diff after the script; this script does not commit, push, or change application code.
"@

Add-Content -LiteralPath $logPath -Value $entry -Encoding UTF8

Write-Host ''
Write-Host 'Handoff appended to docs/council/SESSION-LOG.md.' -ForegroundColor Green
Write-Host 'Next: inspect the appended entry and run:'
Write-Host '  git diff --check'
Write-Host '  git status --short --branch'
Write-Host 'Review and commit/push intended documentation changes manually. No commit or push was performed.'
