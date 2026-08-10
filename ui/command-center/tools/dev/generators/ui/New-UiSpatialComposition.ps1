$root = "tools/architecture/ui"

$files = @(
    "$root/UiSpatialComposition.ts",
    "$root/UiSpatialCompositionBuilder.ts",
    "$root/UiSpatialCompositionReport.ts",
    "$root/run-composition.ts"
)

foreach ($file in $files) {
    if (!(Test-Path $file)) {
        New-Item -ItemType File -Path $file -Force | Out-Null
    }
}

Write-Host "UI Spatial Composition generator created"