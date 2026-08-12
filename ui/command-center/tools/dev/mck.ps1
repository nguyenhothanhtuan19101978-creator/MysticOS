# ==========================================
# MCK ORCHESTRATOR v3.0
# MysticOS Development Control Plane
# ==========================================

param(
    [Parameter(Position=0)]
    [string]$Command = "status",

    [Parameter(Position=1)]
    [string]$Message = "MCK Autonomous Delivery",

    [Parameter(Position=2)]
    [string]$Files = ""
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================="
Write-Host "MCK ORCHESTRATOR v3.0"
Write-Host "============================="
Write-Host ""

function Invoke-MCK {
    param(
        [Parameter(Mandatory=$true)]
        [string]$Name,

        [Parameter(Mandatory=$true)]
        [string]$Script,

        [string[]]$Arguments = @()
    )

    Write-Host ""
    Write-Host "[CHECK] $Name"

    if (-not (Test-Path $Script)) {
        Write-Host "[ERROR] Script Not Found:"
        Write-Host $Script
        exit 1
    }

    try {

        if ($Arguments.Count -gt 0) {

            & powershell `
                -ExecutionPolicy Bypass `
                -File $Script `
                @Arguments

        }
        else {

            & powershell `
                -ExecutionPolicy Bypass `
                -File $Script

        }

        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERROR] $Name Failed"
            exit 1
        }

    }
    catch {

        Write-Host "[ERROR] $Name Failed"
        Write-Host $_
        exit 1
    }

    Write-Host "[PASS] $Name"
}

function Invoke-MCKAuto {

    Write-Host ""
    Write-Host "======================================"
    Write-Host "MCK CANONICAL AUTOMATION FLOW v1.0"
    Write-Host "======================================"
    Write-Host ""

    # ------------------------------------------
    # 0. Initial State
    # ------------------------------------------

    Write-Host "[AUTO 0] Initial State"

    $branch = git branch --show-current
    $status = git status --porcelain

    if ([string]::IsNullOrWhiteSpace($branch)) {
        Write-Host "[ERROR] Cannot detect Git branch"
        exit 1
    }

    Write-Host "Branch:"
    Write-Host $branch

    if ($status) {
        Write-Host "Working Tree:"
        Write-Host "MODIFIED"
    }
    else {
        Write-Host "Working Tree:"
        Write-Host "CLEAN"
    }

    Write-Host "[PASS] Initial State"

    # ------------------------------------------
    # 1. Guardian
    # ------------------------------------------

    Invoke-MCK `
        -Name "Guardian" `
        -Script "$PSScriptRoot/mck-guardian.ps1"

    # ------------------------------------------
    # 2. Risk Analysis
    # ------------------------------------------

    Write-Host ""
    Write-Host "[AUTO 2] Risk Analysis"

    if ([string]::IsNullOrWhiteSpace($Files)) {

        $ChangedFiles = @(git status --porcelain |
            ForEach-Object {
                if ($_ -match '^\s*[A-Z?]+\s+(.+)$') {
                    $matches[1]
                }
            })

        if ($ChangedFiles.Count -gt 0) {
            $RiskFiles = $ChangedFiles -join ","
        }
        else {
            $RiskFiles = "."
        }

    }
    else {

        $RiskFiles = $Files
    }

    Write-Host "Risk Files:"
    Write-Host $RiskFiles

    Invoke-MCK `
        -Name "Risk Analysis" `
        -Script "$PSScriptRoot/mck-risk-analyzer.ps1" `
        -Arguments @(
            "-Files",
            $RiskFiles
        )

    # ------------------------------------------
    # 3. Governance
    # ------------------------------------------

    Write-Host ""
    Write-Host "[AUTO 3] Governance Gate"

    Invoke-MCK `
        -Name "Governance Gate" `
        -Script "$PSScriptRoot/mck-governance-gate.ps1" `
        -Arguments @(
            "-Decision",
            "PROPOSE_NEXT_EVOLUTION",
            "-Confidence",
            "100",
            "-EvidenceScore",
            "100"
        )

    # ------------------------------------------
    # 4. Checkpoint
    # ------------------------------------------

    Invoke-MCK `
        -Name "Checkpoint" `
        -Script "$PSScriptRoot/mck-checkpoint.ps1" `
        -Arguments @(
            "-Next",
            "NEXT DEVELOPMENT"
        )

    # ------------------------------------------
    # 5. Delivery
    # ------------------------------------------

    Write-Host ""
    Write-Host "[AUTO 5] Delivery"

    $currentStatus = git status --porcelain

    if ([string]::IsNullOrWhiteSpace($currentStatus)) {

        Write-Host "[INFO] Working Tree Clean"
        Write-Host "[PASS] No Commit Required"

    }
    else {

        if ([string]::IsNullOrWhiteSpace($Message)) {
            Write-Host "[ERROR] Commit message is required for delivery"
            exit 1
        }

        Write-Host ""
        Write-Host "[STAGE] Git Add"

        if ([string]::IsNullOrWhiteSpace($Files)) {
            git add .
        }
        else {
            git add $Files
        }

        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERROR] Git Add Failed"
            exit 1
        }

        Write-Host "[PASS] Files Staged"

        Write-Host ""
        Write-Host "[COMMIT] Creating Commit"

        git commit -m $Message

        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERROR] Commit Failed"
            exit 1
        }

        Write-Host "[PASS] Commit Created"

        Write-Host ""
        Write-Host "[PUSH] Git Push"

        git push

        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERROR] Git Push Failed"
            exit 1
        }

        Write-Host "[PASS] Push Complete"
    }

    # ------------------------------------------
    # 6. Final State
    # ------------------------------------------

    Write-Host ""
    Write-Host "[AUTO 6] Final State"

    $finalBranch = git branch --show-current
    $finalHead = git log -1 --oneline
    $finalStatus = git status --porcelain

    Write-Host ""
    Write-Host "Branch:"
    Write-Host $finalBranch

    Write-Host ""
    Write-Host "HEAD:"
    Write-Host $finalHead

    Write-Host ""
    Write-Host "Working Tree:"

    if ($finalStatus) {
        Write-Host "MODIFIED"
    }
    else {
        Write-Host "CLEAN"
    }

    Write-Host ""
    Write-Host "======================================"
    Write-Host "MCK CANONICAL AUTOMATION COMPLETE"
    Write-Host "======================================"

    Write-Host ""
    Write-Host "[PASS] Guardian"
    Write-Host "[PASS] Risk Analysis"
    Write-Host "[PASS] Governance"
    Write-Host "[PASS] Checkpoint"
    Write-Host "[PASS] Delivery"
    Write-Host "[PASS] Final State"

    Write-Host ""
}

$ToolPath = $PSScriptRoot

switch ($Command.ToLower()) {

    # ==========================================
    # CANONICAL AUTOMATION
    # ==========================================

    "auto" {

        Invoke-MCKAuto

        break
    }

    # ==========================================
    # COMMIT
    # ==========================================

    "commit" {

        if ([string]::IsNullOrWhiteSpace($Message)) {
            Write-Host "[ERROR] Commit message is required"
            exit 1
        }

        Invoke-MCK `
            "Commit Automation" `
            "$PSScriptRoot/mck-commit.ps1" `
            @(
                "-Message",
                $Message
            )

        break
    }

    # ==========================================
    # VALIDATION
    # ==========================================

    "validate" {

        Invoke-MCK `
            "Validation" `
            "$PSScriptRoot/mck-validate.ps1"

        break
    }

    # ==========================================
    # CHECKPOINT
    # ==========================================

    "checkpoint" {

        Invoke-MCK `
            "Checkpoint" `
            "$PSScriptRoot/mck-checkpoint.ps1"

        break
    }

    # ==========================================
    # RELEASE
    # ==========================================

    "release" {

        if ([string]::IsNullOrWhiteSpace($Message)) {
            Write-Host "[ERROR] Release message is required"
            exit 1
        }

        Invoke-MCK `
            "Release" `
            "$PSScriptRoot/mck-release.ps1" `
            @(
                "-Milestone",
                $Message,
                "-Message",
                $Message
            )

        break
    }

    # ==========================================
    # RECOVERY
    # ==========================================

    "recovery" {

        Invoke-MCK `
            "Recovery" `
            "$PSScriptRoot/mck-recovery.ps1"

        break
    }

    # ==========================================
    # STATUS
    # ==========================================

    "status" {

        Invoke-MCK `
            "Status" `
            "$PSScriptRoot/mck-status.ps1"

        break
    }

    # ==========================================
    # SESSION
    # ==========================================

    "session" {

        Invoke-MCK `
            "Session" `
            "$PSScriptRoot/mck-session.ps1"

        break
    }

    # ==========================================
    # HYGIENE
    # ==========================================

    "hygiene" {

        Invoke-MCK `
            "Hygiene" `
            "$PSScriptRoot/mck-hygiene.ps1"

        break
    }

    # ==========================================
    # GUARDIAN
    # ==========================================

    "guardian" {

        Invoke-MCK `
            "Guardian" `
            "$PSScriptRoot/mck-guardian.ps1"

        break
    }

    # ==========================================
    # PIPELINE
    # ==========================================

    "pipeline" {

        Invoke-MCK `
            "Pipeline" `
            "$PSScriptRoot/mck-pipeline.ps1" `
            @(
                "-Message",
                $Message
            )

        break
    }

    # ==========================================
    # LOOP
    # ==========================================

    "loop" {

        Write-Host ""
        Write-Host "[MCK] Autonomous Development Loop"
        Write-Host ""

        Invoke-MCK `
            "Loop" `
            "$PSScriptRoot/mck-loop.ps1"

        break
    }

    # ==========================================
    # HELP
    # ==========================================

    "help" {

        Write-Host ""
        Write-Host "MCK ORCHESTRATOR v3.0"
        Write-Host ""
        Write-Host "Available Commands:"
        Write-Host ""
        Write-Host "  auto        Canonical automation flow"
        Write-Host "  commit      Commit automation"
        Write-Host "  validate    TypeScript + build validation"
        Write-Host "  checkpoint  Development checkpoint"
        Write-Host "  release     Release preparation"
        Write-Host "  recovery    Recovery engine"
        Write-Host "  status      System status"
        Write-Host "  session     Session management"
        Write-Host "  hygiene     Repository hygiene"
        Write-Host "  guardian    Development safety gate"
        Write-Host "  pipeline    Legacy delivery pipeline"
        Write-Host "  loop        Autonomous development loop"
        Write-Host ""
        Write-Host "Examples:"
        Write-Host ""
        Write-Host '  .\tools\dev\mck.ps1 status'
        Write-Host '  .\tools\dev\mck.ps1 validate'
        Write-Host '  .\tools\dev\mck.ps1 auto'
        Write-Host '  .\tools\dev\mck.ps1 auto "MCK-AUTO-012 canonical automation"'
        Write-Host ""
        break
    }

    # ==========================================
    # UNKNOWN COMMAND
    # ==========================================

    default {

        Write-Host ""
        Write-Host "[ERROR] Unknown MCK Command"
        Write-Host ""

        Write-Host "Available Commands:"
        Write-Host ""
        Write-Host "  auto"
        Write-Host "  commit"
        Write-Host "  validate"
        Write-Host "  checkpoint"
        Write-Host "  release"
        Write-Host "  recovery"
        Write-Host "  status"
        Write-Host "  session"
        Write-Host "  hygiene"
        Write-Host "  guardian"
        Write-Host "  pipeline"
        Write-Host "  loop"
        Write-Host "  help"
        Write-Host ""

        exit 1
    }
}

Write-Host ""
Write-Host "============================="
Write-Host "MCK ORCHESTRATOR COMPLETE"
Write-Host "============================="
Write-Host ""