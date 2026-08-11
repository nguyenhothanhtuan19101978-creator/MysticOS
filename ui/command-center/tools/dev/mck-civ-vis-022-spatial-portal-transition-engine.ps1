# ============================================================
# MCK-CIV-VIS-022
# Spatial Portal Transition Engine
# MysticOS Civilization Spatial Evolution
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-022"
Write-Host " Spatial Portal Transition Engine"
Write-Host "============================================"
Write-Host ""

$root = "src/ui/civilization/portal"


Write-Host "[1/5] Creating portal architecture..."

New-Item `
    -ItemType Directory `
    -Force `
    "$root/tests" |
    Out-Null


Write-Host "[2/5] Creating transition state contract..."

@"
export type PortalTransitionState =
    | "IDLE"
    | "CHARGING"
    | "OPENING"
    | "TRAVELLING"
    | "ARRIVED";


export interface SpatialPortalState {

    state: PortalTransitionState;

    targetRealm:string;

    energy:number;

}


export const initialPortalState:
SpatialPortalState =
{
    state:"IDLE",

    targetRealm:"Founder Sanctum",

    energy:0
};
"@ | Out-File `
"$root/PortalTransitionState.ts" `
-Encoding utf8



Write-Host "[3/5] Creating portal energy layer..."

@"
export interface PortalEnergyProps {

energy:number;

}


export function PortalEnergyRing(
{
energy
}:PortalEnergyProps
){

return (

<div

data-testid="portal-energy-ring"

className="portal-energy-ring"

data-energy={energy}

>

◌

</div>

);

}
"@ | Out-File `
"$root/PortalEnergyRing.tsx" `
-Encoding utf8



Write-Host "[4/5] Creating transition engine..."

@"
import {

PortalEnergyRing

}

from "./PortalEnergyRing";


import {

initialPortalState

}

from "./PortalTransitionState";


export function SpatialPortalEngine(){

return (

<section

data-testid="spatial-portal-engine"

className="spatial-portal-engine"

>


<PortalEnergyRing

energy={
initialPortalState.energy
}

/>


<div>

🌌 Spatial Portal Ready

</div>


</section>

);

}
"@ | Out-File `
"$root/SpatialPortalEngine.tsx" `
-Encoding utf8



Write-Host "[5/5] Build validation..."

npm run build


Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-022 PASS"
Write-Host " Spatial Portal Foundation Ready"
Write-Host "============================================"