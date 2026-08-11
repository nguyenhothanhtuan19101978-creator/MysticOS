# ============================================================
# MCK-CIV-VIS-037
# Civilization Mission Layer Navigation
#
# MysticOS Civilization Spatial Evolution
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-037"
Write-Host " Civilization Mission Layer Navigation"
Write-Host "============================================"
Write-Host ""


$root = "src/ui/civilization/mission"


Write-Host "[1/6] Creating mission architecture..."

New-Item `
    -ItemType Directory `
    -Force `
    "$root/tests" |
    Out-Null



Write-Host "[2/6] Creating Mission Layer State..."


@"
export type MissionLayerStatus =

    | "LOCKED"
    | "AVAILABLE"
    | "ACTIVE"
    | "COMPLETED";


export interface MissionLayer {

    id:string;

    name:string;

    realm:string;

    status:MissionLayerStatus;

    progress:number;

}



export const CivilizationMissionLayers:

MissionLayer[] =

[

{

id:"mission-origin",

name:"Genesis Foundation",

realm:"Founder Realm",

status:"COMPLETED",

progress:100

},

{

id:"mission-intelligence",

name:"Intelligence Awakening",

realm:"Neural Realm",

status:"ACTIVE",

progress:65

},

{

id:"mission-evolution",

name:"Evolution Horizon",

realm:"Future Realm",

status:"AVAILABLE",

progress:0

}

];
"@ | Out-File `
"$root/MissionLayerState.ts" `
-Encoding utf8



Write-Host "[3/6] Creating Mission Realm Registry..."


@"
import {

CivilizationMissionLayers

}

from "./MissionLayerState";


export function MissionRealmRegistry(){


return CivilizationMissionLayers.map(

mission =>

({

missionId:
mission.id,

realm:
mission.realm,

available:
mission.status !== "LOCKED"

})

);


}
"@ | Out-File `
"$root/MissionRealmRegistry.ts" `
-Encoding utf8



Write-Host "[4/6] Creating Mission Journey Tracker..."


@"
export interface MissionJourneyRecord {

mission:string;

enteredAt:string;

}


export const CurrentMissionJourney:

MissionJourneyRecord =

{

mission:
"Intelligence Awakening",

enteredAt:
new Date().toISOString()

};
"@ | Out-File `
"$root/MissionJourneyTracker.ts" `
-Encoding utf8



Write-Host "[5/6] Creating Mission Navigator Surface..."


@"
import {

CivilizationMissionLayers

}

from "./MissionLayerState";


export function CivilizationMissionNavigator(){


return (

<section

data-testid="civilization-mission-navigator"

className="civilization-mission-navigator"

>


<h2>

🚀 Civilization Mission Layer Navigation

</h2>


{

CivilizationMissionLayers.map(

mission =>

<div

key={
mission.id
}

>

<div>

{mission.name}

</div>


<div>

Realm:

{
mission.realm
}

</div>


<div>

Status:

{
mission.status
}

</div>


<div>

Progress:

{
mission.progress
}

%

</div>


</div>

)

}


</section>

);

}
"@ | Out-File `
"$root/CivilizationMissionNavigator.tsx" `
-Encoding utf8



Write-Host "[6/6] Build validation..."

npm run build


Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-037 PASS"
Write-Host " Mission Layer Navigation Ready"
Write-Host "============================================"