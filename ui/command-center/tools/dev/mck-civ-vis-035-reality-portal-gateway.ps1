# ============================================================
# MCK-CIV-VIS-035
# Civilization Reality Portal Gateway
#
# MysticOS Civilization Spatial Evolution
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-035"
Write-Host " Civilization Reality Portal Gateway"
Write-Host "============================================"
Write-Host ""


$root = "src/ui/civilization/portal"


Write-Host "[1/5] Creating portal architecture..."

New-Item `
    -ItemType Directory `
    -Force `
    "$root/tests" |
    Out-Null



Write-Host "[2/5] Creating Portal Gateway State..."


@"
export type PortalStatus =

    | "CLOSED"
    | "CHARGING"
    | "OPEN"
    | "TRANSITION";


export interface PortalGatewayState {

    id:string;

    destination:string;

    status:PortalStatus;

    energy:number;

}



export const RealityPortalState:

PortalGatewayState =

{

id:
"reality-gateway",

destination:
"Future Civilization Realm",

status:
"CHARGING",

energy:
85

};
"@ | Out-File `
"$root/PortalGatewayState.ts" `
-Encoding utf8



Write-Host "[3/5] Creating Portal Transition Pulse..."


@"
import {

RealityPortalState

}

from "./PortalGatewayState";


export function PortalTransitionPulse(){


return (

<div

data-testid="portal-transition-pulse"

className="portal-transition-pulse"

>


🌌 Portal Energy


<div>

Status:

{
RealityPortalState.status
}

</div>


<div>

Destination:

{
RealityPortalState.destination
}

</div>


<div>

Energy:

{
RealityPortalState.energy
}

%

</div>


</div>

);

}
"@ | Out-File `
"$root/PortalTransitionPulse.tsx" `
-Encoding utf8



Write-Host "[4/5] Creating Reality Portal Gateway..."


@"
import {

PortalTransitionPulse

}

from "./PortalTransitionPulse";


import {

RealityPortalState

}

from "./PortalGatewayState";


export function RealityPortalGateway(){


return (

<section

data-testid="reality-portal-gateway"

className="reality-portal-gateway"

>


<h2>

🌀 Civilization Reality Portal Gateway

</h2>


<PortalTransitionPulse />


<div>

Gateway:

{
RealityPortalState.id
}

</div>


</section>

);

}
"@ | Out-File `
"$root/RealityPortalGateway.tsx" `
-Encoding utf8



Write-Host "[5/5] Build validation..."

npm run build


Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-035 PASS"
Write-Host " Reality Portal Gateway Ready"
Write-Host "============================================"