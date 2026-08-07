param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$true)]
    [string]$Files
)


Write-Host ""
Write-Host "============================"
Write-Host "MCK AUTO FLOW"
Write-Host "============================"


# ==================================
# 1. Git Branch Check
# ==================================

Write-Host ""
Write-Host "[CHECK] Git Branch"


$branch =
    git branch --show-current


if ([string]::IsNullOrWhiteSpace($branch)) {

    Write-Host "[FAIL] Cannot detect Git branch"
    exit 1
}


Write-Host "Branch:"
Write-Host $branch

Write-Host "[PASS] Branch Valid"



# ==================================
# 2. Risk Analysis
# ==================================

Write-Host ""
Write-Host "[RISK] Architecture Risk Analysis"


.\tools\dev\mck-risk-analyzer.ps1 `
-Files $Files


if ($LASTEXITCODE -ne 0) {

    Write-Host "[FAIL] Risk Analysis Failed"
    exit 1
}


Write-Host "[PASS] Risk Analysis Complete"



# ==================================
# 3. Risk Classification
# ==================================

$risk = "LOW"


if ($Files -match "src/core/kernel") {

    $risk = "CRITICAL"

}
elseif ($Files -match "src/core/agent") {

    $risk = "HIGH"

}
elseif ($Files -match "src/core/runtime") {

    $risk = "HIGH"

}
elseif ($Files -match "src/core") {

    $risk = "MEDIUM"

}



Write-Host ""
Write-Host "Risk Classification:"
Write-Host $risk



# ==================================
# 4. TypeScript Validation
# ==================================

Write-Host ""
Write-Host "[CHECK] TypeScript Validation"


npx tsc --noEmit


if ($LASTEXITCODE -ne 0) {

    Write-Host "[FAIL] TypeScript Failed"
    exit 1
}


Write-Host "[PASS] TypeScript Passed"



# ==================================
# 5. Git Status Check
# ==================================

Write-Host ""
Write-Host "[CHECK] Git Changes"


$status =
    git status --porcelain


if ([string]::IsNullOrWhiteSpace($status)) {

    Write-Host "[FAIL] No Changes Detected"
    exit 1
}


Write-Host "[PASS] Changes Detected"



# ==================================
# 6. Delivery Evidence Report
# ==================================

Write-Host ""
Write-Host "[REPORT] Generating Delivery Evidence"


.\tools\dev\mck-report.ps1 `
-Message $Message `
-Risk $risk `
-Status "READY_FOR_DELIVERY" `
-Branch $branch


if ($LASTEXITCODE -ne 0) {

    Write-Host "[FAIL] Report Generation Failed"
    exit 1
}


Write-Host "[PASS] Delivery Report Generated"



# ==================================
# 7. Git Add
# ==================================

Write-Host ""
Write-Host "[STAGE] Git Add"


git add $Files


if ($LASTEXITCODE -ne 0) {

    Write-Host "[FAIL] Git Add Failed"
    exit 1
}


Write-Host "[PASS] Files Staged"



# ==================================
# 8. Commit
# ==================================

Write-Host ""
Write-Host "[COMMIT] Creating Commit"


git commit -m $Message


if ($LASTEXITCODE -ne 0) {

    Write-Host "[FAIL] Commit Failed"
    exit 1
}


Write-Host "[PASS] Commit Created"



# ==================================
# 9. Push
# ==================================

Write-Host ""
Write-Host "[PUSH] Git Push"


git push


if ($LASTEXITCODE -ne 0) {

    Write-Host "[FAIL] Push Failed"
    exit 1
}


Write-Host "[PASS] Push Complete"



# ==================================
# 10. Final Report
# ==================================

Write-Host ""
Write-Host "============================"
Write-Host "MCK AUTO FLOW COMPLETE"
Write-Host "============================"


Write-Host ""
Write-Host "Branch:"
Write-Host $branch


Write-Host ""
Write-Host "Message:"
Write-Host $Message


Write-Host ""
Write-Host "Risk:"
Write-Host $risk


Write-Host ""
Write-Host "Status:"
Write-Host "[PASS] Validation"
Write-Host "[PASS] Risk Analysis"
Write-Host "[PASS] Delivery Report"
Write-Host "[PASS] Commit"
Write-Host "[PASS] Push"