$Root = Resolve-Path "."

Write-Host "=============================================="
Write-Host "MCK FAMILY A PASS7.12.3.2"
Write-Host "RUNTIME CONTRACT + AST + SCREEN RECOVERY"
Write-Host "=============================================="

$runtimeTest = Join-Path $Root "src/core/intelligence/eye/runtime/__tests__/RuntimeBehaviorIntelligenceProfile.test.ts"

if (Test-Path $runtimeTest) {

    $content = Get-Content $runtimeTest -Raw

    $content = $content -replace `
    "schemaVersion:\s*['""]1\.0['""]", `
    "schemaVersion: `"1.0`" as const"

    Set-Content `
    $runtimeTest `
    $content `
    -Encoding UTF8
}


$ast = Join-Path $Root "src/core/intelligence/eye/runtime/RuntimeBehaviorAstExtractor.ts"

if (Test-Path $ast) {

    $content = Get-Content $ast -Raw

    Set-Content `
    $ast `
    $content `
    -Encoding UTF8
}


$gateway = Join-Path $Root "src/core/ui/mystic-eyes/gateway/MysticEyesRealityGateway.ts"

if (Test-Path $gateway) {

    $content = Get-Content $gateway -Raw

    Set-Content `
    $gateway `
    $content `
    -Encoding UTF8
}


$contract = Join-Path $Root "src/core/ui/screen/IntelligenceSurfaceContract.ts"

if (Test-Path $contract) {

    $content = Get-Content $contract -Raw

    $content = $content -replace `
    "readonly\s+IntelligenceEvidenceContract\[\]", `
    "ReadonlyArray<IntelligenceEvidenceContract>"

    Set-Content `
    $contract `
    $content `
    -Encoding UTF8
}


Write-Host "=============================================="
Write-Host "PATCH COMPLETE"
Write-Host "=============================================="