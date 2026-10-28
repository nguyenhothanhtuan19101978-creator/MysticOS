# ==================================================
# MCK-SPATIAL-REALITY-002.2
# Spatial Region Migration
# ==================================================

$file =
"src/ui/mystic-space/layout/MysticOSWorldComposition.tsx"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-002.2 ==="



$content = Get-Content $file -Raw



# Add imports

$content = $content -replace `
'import \{\s*MysticOSSpatialRegion\s*\}\s*from "./MysticOSSpatialRegion";',
'import {
    RealityWorldBridge
} from "../reality/RealityWorldBridge";


import {
    SpatialWorldNode
} from "../reality/SpatialWorldNode";'



# Replace opening wrapper

$content = $content -replace `
'<MysticOSSpatialRegion',
'<SpatialWorldNode'



# Replace closing tags

$content = $content -replace `
'</MysticOSSpatialRegion>',
'</SpatialWorldNode>'



# Insert bridge wrapper

$content = $content -replace `
'return \(\s*<div',
'return (
        <RealityWorldBridge>

        <div'



$content = $content -replace `
'</div>\s*\);\s*\}',
'</div>

        </RealityWorldBridge>
    );
}'



Set-Content `
-Path $file `
-Value $content `
-Encoding utf8



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-002.2 COMPLETE"