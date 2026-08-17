<#
MCK-FOUNDER-SPACE-002.1
Founder Spatial Registry Adapter Generator

Purpose:
- Create adapter layer between Founder Spatial Registry
  and MysticOS Spatial Composition Runtime

Architecture:
Contract
   ↓
Registry
   ↓
Adapter
   ↓
Composition

MUST NOT:
- modify UI layout
- modify 3D renderer
- bypass spatial registry
#>


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-FOUNDER-SPACE-002.1"
Write-Host " Founder Spatial Registry Adapter"
Write-Host "=============================================="
Write-Host ""


$root =
"src/core/spatial/founder"



New-Item `
    -ItemType Directory `
    -Force `
    -Path $root | Out-Null



@'
/**
 * Founder Spatial Registry Adapter
 *
 * MCK-FOUNDER-SPACE-002.1
 *
 * Boundary:
 *
 * Founder Spatial Registry
 *          |
 *          ↓
 * Composition Runtime
 *
 * Adapter only.
 *
 * MUST NOT:
 * - render UI
 * - execute commands
 * - control governance
 */


import {
    FounderSpatialRegistry
}
from "./FounderSpatialRegistry";


import type {
    FounderSpatialPlacement
}
from "./FounderSpatialPlacementContract";



export class FounderSpatialRegistryAdapter {



    constructor(
        private registry:
            FounderSpatialRegistry
    ){}




    resolveFounderPlacement():

    FounderSpatialPlacement {


        return (

            this.registry
                .getFounderPlacement()

        );

    }



}
'@ |
Set-Content `
"$root/FounderSpatialRegistryAdapter.ts" `
-Encoding UTF8



@'
/**
 * Founder Spatial Registry Provider
 *
 * Runtime access boundary
 *
 * MCK-FOUNDER-SPACE-002.1
 */


import {
    FounderSpatialRegistry
}
from "./FounderSpatialRegistry";


export function createFounderSpatialRegistry(){


    return new FounderSpatialRegistry();


}
'@ |
Set-Content `
"$root/createFounderSpatialRegistry.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "MCK-FOUNDER-SPACE-002.1 COMPLETE"
Write-Host "Founder Spatial Registry Adapter created"
Write-Host ""