# ============================================================
# MCK-CIV-VIS-024
# Spatial Travel Experience Layer
#
# MysticOS Civilization Spatial Evolution
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-024"
Write-Host " Spatial Travel Experience Layer"
Write-Host "============================================"
Write-Host ""


$root = "src/ui/civilization/travel"


Write-Host "[1/5] Creating travel architecture..."

New-Item `
    -ItemType Directory `
    -Force `
    "$root/tests" |
    Out-Null



Write-Host "[2/5] Creating travel sequence state..."

@"
export type TravelSequenceState =

    | "READY"
    | "CHARGING"
    | "PORTAL_OPEN"
    | "TRANSITION"
    | "ARRIVED";


export interface SpatialTravelState {

    state:TravelSequenceState;

    sourceRealm:string;

    targetRealm:string;

    progress:number;

}


export const initialSpatialTravelState:
SpatialTravelState =
{

state:"READY",

sourceRealm:
"Founder Sanctum",

targetRealm:
"Intelligence Realm",

progress:0

};
"@ | Out-File `
"$root/TravelSequenceState.ts" `
-Encoding utf8



Write-Host "[3/5] Creating temporal transition effect..."

@"
interface Props {

progress:number;

}


export function TemporalTransitionEffect(
{
progress
}:Props
){

return (

<div

data-testid="temporal-transition-effect"

className="temporal-transition-effect"

data-progress={
progress
}

>

✦ Temporal Transition ✦

</div>

);

}
"@ | Out-File `
"$root/TemporalTransitionEffect.tsx" `
-Encoding utf8



Write-Host "[4/5] Creating travel experience..."

@"
import {

TemporalTransitionEffect

}

from "./TemporalTransitionEffect";


import {

initialSpatialTravelState

}

from "./TravelSequenceState";


export function SpatialTravelExperience(){

return (

<section

data-testid="spatial-travel-experience"

className="spatial-travel-experience"

>


<TemporalTransitionEffect

progress={
initialSpatialTravelState.progress
}

/>


<div>

🚀 Spatial Travel Ready

</div>


</section>

);

}
"@ | Out-File `
"$root/SpatialTravelExperience.tsx" `
-Encoding utf8



Write-Host "[5/5] Build validation..."

npm run build


Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-024 PASS"
Write-Host " Spatial Travel Experience Foundation Ready"
Write-Host "============================================"