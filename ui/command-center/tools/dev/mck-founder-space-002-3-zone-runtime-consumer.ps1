<#
MCK-FOUNDER-SPACE-002.3
Founder Zone Runtime Consumer

Purpose:
Create UI boundary consumer
for Founder spatial runtime state.

MUST NOT:
- control spatial engine
- modify renderer
- modify temple layer
#>


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-FOUNDER-SPACE-002.3"
Write-Host " Founder Zone Runtime Consumer"
Write-Host "=============================================="
Write-Host ""


$path =
"src/ui/mystic-space/founder"



New-Item `
-Type Directory `
-Force `
-Path $path | Out-Null



@'
/**
 * Founder Zone Runtime Consumer
 *
 * MCK-FOUNDER-SPACE-002.3
 *
 * UI boundary:
 *
 * Runtime State
 *       |
 *       ↓
 * Founder Zone
 */


import type {
    FounderPlacementRuntimeState
}
from "../../../core/spatial/founder/FounderPlacementRuntimeBinding";



export interface FounderZoneRuntimeConsumerProps {


    runtime:
    FounderPlacementRuntimeState;


}



export function consumeFounderZoneRuntime(

    runtime:
    FounderPlacementRuntimeState

){


    return {


        visible:
            runtime.visible,


        transform:
            runtime.transform


    };


}
'@ |
Set-Content `
"$path/FounderZoneRuntimeConsumer.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "MCK-FOUNDER-SPACE-002.3 COMPLETE"
Write-Host "Founder Zone Runtime Consumer created"
Write-Host ""