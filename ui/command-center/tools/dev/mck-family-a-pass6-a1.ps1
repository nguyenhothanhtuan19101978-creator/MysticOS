$ErrorActionPreference = "Stop"

# ==================================================
# MCK-FAMILY-A-PASS6-AUTO-REPAIR-01
# ==================================================

# 1. MysticOSArchitectureRules.ts
$f = "src/core/intelligence/code-vision/MysticOSArchitectureRules.ts"
$s = Get-Content $f -Raw

# First rule: evaluate parameter must be context because it is used.
$s = $s -replace 'evaluate\(_context\)\s*\{\s*const count =\s*context\.components', 'evaluate(context) {`r`n`r`nconst count = context.components'

# Second rule: context is intentionally unused.
$s = $s -replace 'evaluate\(context\)\s*\{\s*\r?\n\s*return \{', 'evaluate(_context) {`r`n`r`nreturn {'

Set-Content $f $s -Encoding UTF8


# 2. RuntimeBehaviorAstExtractor.test.ts
$f = "src/core/intelligence/eye/runtime/__tests__/RuntimeBehaviorAstExtractor.test.ts"
$s = Get-Content $f -Raw

$s = $s -replace `
    'return extractor\.extract\(\{\s*sourceFile:\s*createSourceFile\(source\),\s*\}\);',
    'return extractor.extract({`r`n    sourceFile: source,`r`n  });'

Set-Content $f $s -Encoding UTF8


# 3. FounderIntelligenceAggregator.test.ts
$f = "src/core/intelligence/founder/__tests__/FounderIntelligenceAggregator.test.ts"
$s = Get-Content $f -Raw

$s = $s -replace '\s*severity:"medium",\r?\n', "`r`n"

Set-Content $f $s -Encoding UTF8


Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "PASS6-A1 REPAIR COMPLETE" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan

npx tsc -b --pretty false 2>&1 |
    Tee-Object .\family-a-pass6-after-a1.txt
