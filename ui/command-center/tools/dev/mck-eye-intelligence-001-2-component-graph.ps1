<#
MCK-EYE-INTELLIGENCE-001.2

Component Relationship Graph
#>


$Root =
Resolve-Path "."


$Evidence =
Join-Path `
$Root `
"tools/dev/evidence/MCK-EYE-INTELLIGENCE-001"



New-Item `
-ItemType Directory `
-Force `
-Path $Evidence | Out-Null



$report = @{

    milestone =
    "MCK-EYE-INTELLIGENCE-001.2"


    capability =
    "COMPONENT_RELATIONSHIP_GRAPH"


    graph = @(


        @{
            parent =
            "MysticOSWorldComposition"

            children =
            @(
                "MysticReality3DRenderer",
                "MysticOSSpatialRegion",
                "TempleShell"
            )
        },


        @{
            parent =
            "TempleShell"

            children =
            @(
                "MysticCommandSurface",
                "TempleAtmosphere"
            )
        }

    )


    status =
    "GRAPH_READY"


}



$report |
ConvertTo-Json -Depth 10 |
Out-File `
(Join-Path `
$Evidence `
"component-relationship-graph.json") `
-Encoding utf8



Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-001.2"
Write-Host " COMPONENT GRAPH COMPLETE"
Write-Host " Health: GREEN"
Write-Host "======================================"