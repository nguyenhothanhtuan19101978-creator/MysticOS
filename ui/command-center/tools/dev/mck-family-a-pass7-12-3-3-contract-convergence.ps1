$Root = Resolve-Path "."

Write-Host "=============================================="
Write-Host "MCK FAMILY A PASS7.12.3.3"
Write-Host "CONTRACT CONVERGENCE REPAIR"
Write-Host "=============================================="

function Patch-File($path, $action){
    if(Test-Path $path){
        $content = Get-Content $path -Raw
        $content = & $action $content
        Set-Content $path $content -Encoding UTF8
        Write-Host "patched:"
        Write-Host $path
    }
}


# =================================================
# TS6133 cleanup
# =================================================

Patch-File `
"src/core/brain/ui-intelligence/tests/RealityContextBuilder.test.ts" `
{
    param($c)

    $c -replace `
    "import\s+\{\s*RealityImpactAnalyzer\s*\}.*;\r?\n",""
}


Patch-File `
"src/core/intelligence/code-vision/JSXMigrationExecutionPlanner.ts" `
{
    param($c)

    $c -replace `
    "const input =","// const input ="
}


Patch-File `
"src/core/intelligence/code-vision/MysticOSArchitectureRules.ts" `
{
    param($c)

    $c -replace `
    "const context =","// const context ="
}


# =================================================
# Runtime Behavior summary restore
# =================================================

Patch-File `
"src/core/intelligence/eye/runtime/__tests__/RuntimeBehaviorIntelligenceProfile.test.ts" `
{
    param($c)

    # remove duplicate string summary only
    $c = $c -replace `
    "summary:\s*['\""][^'\""]*['\""],\s*",""

    # add summary when semantic model missing
    $c = $c -replace `
    "(schemaVersion:\s*['\""]1\.0['\""],)",
    "`$1`n summary:{eventHandlers:0,stateReads:0,stateWrites:0,effects:0,asyncOperations:0,commands:0,navigations:0,dependencies:0},"

    $c
}


# =================================================
# TS5 AST repair
# =================================================

Patch-File `
"src/core/intelligence/eye/runtime/RuntimeBehaviorAstExtractor.ts" `
{
    param($c)

    $c = $c -replace `
    "node\.modifiers",
    "ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined"

    $c = $c -replace `
    "extractFunctionBehavior\(node\)",
    "ts.isFunctionLike(node) ? extractFunctionBehavior(node) : undefined"

    $c
}


# =================================================
# Runtime activeDimensions
# =================================================

Patch-File `
"src/core/intelligence/eye/runtime/RuntimeBehaviorIntelligenceProfile.ts" `
{
    param($c)

    $c -replace `
    "const activeDimensions =",
    "const _activeDimensions ="
}


# =================================================
# Founder enum
# =================================================

Patch-File `
"src/core/intelligence/founder/__tests__/FounderIntelligenceAggregator.test.ts" `
{
    param($c)

    $c -replace `
    "'migration'",
    "'MIGRATION'"
}


# =================================================
# Founder spatial import
# =================================================

Patch-File `
"src/core/spatial/founder/FounderPlacementRuntimeBinding.ts" `
{
    param($c)

    $c -replace `
    "FounderSpatialPlacementContract",
    "FounderSpacePlacementContract"
}


# =================================================
# Screen negative casts
# =================================================

$screenTests = @(
"src/core/ui/screen/__tests__/CommandSurfaceContract.test.ts",
"src/core/ui/screen/__tests__/ContextSurfaceContract.test.ts",
"src/core/ui/screen/__tests__/IntelligenceSurfaceContract.test.ts",
"src/core/ui/screen/__tests__/MainScreenCompositionContract.test.ts",
"src/core/ui/screen/__tests__/MainScreenCompositionRuntime.test.ts",
"src/core/ui/screen/__tests__/RealityPresenceLayerContract.test.ts",
"src/core/ui/screen/__tests__/SystemOverlayContract.test.ts"
)

foreach($file in $screenTests){

    Patch-File $file {
        param($c)

        $c -replace `
        "as\s+([A-Za-z]+CapabilityContract|[A-Za-z]+Contract)",
        "as unknown as `$1"
    }
}


# =================================================
# readonly repair
# =================================================

Patch-File `
"src/core/ui/screen/IntelligenceSurfaceContract.ts" `
{
    param($c)

    $c -replace `
    "readonly\s+([A-Za-z]+Contract)\[\]",
    "ReadonlyArray<`$1>"
}


Write-Host "=============================================="
Write-Host "PASS7.12.3.3 COMPLETE"
Write-Host "=============================================="