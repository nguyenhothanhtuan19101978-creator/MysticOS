# ============================================================
# MCK-FOUNDER-SPACE-001.2
# Founder Sanctum Spatial Integration
#
# Purpose:
# Move Founder Zone from overlay root
# into MysticOS World Spatial Region
# ============================================================


$root =
"src\ui\mystic-space"


$world =
"$root\layout\MysticOSWorldComposition.tsx"


$compositionRoot =
"$root\layout\MysticOSSpatialCompositionRoot.tsx"


$sanctum =
"$root\founder\FounderSanctum.tsx"



Write-Host ""
Write-Host "============================================"
Write-Host " MCK-FOUNDER-SPACE-001.2"
Write-Host " Founder Spatial Integration"
Write-Host "============================================"
Write-Host ""



# ------------------------------------------------------------
# 1. Remove Founder overlay from SpatialCompositionRoot
# ------------------------------------------------------------


$content =
Get-Content $compositionRoot -Raw



$content =
$content -replace `
'import \{\s*FounderZone\s*\} from "\.\./zones/FounderZone";',
''



$content =
$content -replace `
'const founder =[\s\S]*?;\s*',
''



$content =
$content -replace `
'\{\s*founder\?\.visible && \(\s*<FounderZone\s*/>\s*\)\s*\}',
''



Set-Content `
$compositionRoot `
$content `
-Encoding UTF8



Write-Host "Removed Founder overlay root"



# ------------------------------------------------------------
# 2. Inject Founder into World Composition
# ------------------------------------------------------------


$content =
Get-Content $world -Raw



if(
$content -notmatch "FounderZone"
){

$content =
$content -replace `
'import \{\s*StrategicPlanningZone\s*\}',
'import {
    StrategicPlanningZone
}

import {
    FounderZone
}'


}



$old =
@"
                    <StrategicPlanningZone />


"@



$new =
@"
                    <FounderZone />


                    <StrategicPlanningZone />


"@



$content =
$content.Replace(
$old,
$new
)



Set-Content `
$world `
$content `
-Encoding UTF8



Write-Host "Injected FounderZone into World"



# ------------------------------------------------------------
# 3. Remove absolute overlay from FounderSanctum
# ------------------------------------------------------------


$content =
Get-Content $sanctum -Raw



$content =
$content -replace `
'position:"absolute",',''


$content =
$content -replace `
'top:"40px",',''


$content =
$content -replace `
'left:"40px",',''


$content =
$content -replace `
'zIndex:100,',''



Set-Content `
$sanctum `
$content `
-Encoding UTF8



Write-Host "Converted FounderSanctum to spatial surface"



# ------------------------------------------------------------
# Validation
# ------------------------------------------------------------


Write-Host ""
Write-Host "Running TypeScript validation..."
Write-Host ""

npx tsc --noEmit


Write-Host ""
Write-Host "MCK-FOUNDER-SPACE-001.2 COMPLETE"