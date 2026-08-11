# ============================================================
# MCK-CIV-VIS-023
# Realm Selection & Mission Layer
#
# MysticOS Civilization Spatial Evolution
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-023"
Write-Host " Realm Selection & Mission Layer"
Write-Host "============================================"
Write-Host ""


$root = "src/ui/civilization/realm"


Write-Host "[1/5] Creating realm architecture..."

New-Item `
    -ItemType Directory `
    -Force `
    "$root/tests" |
    Out-Null



Write-Host "[2/5] Creating Realm Registry..."

@"
export interface CivilizationRealm {

    id:string;

    name:string;

    description:string;

    destination:string;

}


export const CivilizationRealms:
CivilizationRealm[] =
[

{
    id:"founder-sanctum",
    name:"🏛 Founder Sanctum",
    description:"Founder command origin realm",
    destination:"founder"
},

{
    id:"intelligence-realm",
    name:"🧠 Intelligence Realm",
    description:"Knowledge and reasoning space",
    destination:"intelligence"
},

{
    id:"runtime-realm",
    name:"⚙ Runtime Realm",
    description:"Living system execution space",
    destination:"runtime"
},

{
    id:"memory-realm",
    name:"🌊 Memory River",
    description:"Civilization memory flow",
    destination:"memory"
},

{
    id:"evolution-realm",
    name:"🚀 Evolution Horizon",
    description:"Future civilization expansion",
    destination:"evolution"
}

];
"@ | Out-File `
"$root/RealmRegistry.ts" `
-Encoding utf8



Write-Host "[3/5] Creating Mission Layer..."

@"
export interface MissionLayer {

    realmId:string;

    mission:string;

    activated:boolean;

}


export const initialMissionLayer:
MissionLayer =
{

realmId:
"founder-sanctum",

mission:
"Await Founder Intent",

activated:false

};
"@ | Out-File `
"$root/MissionLayer.ts" `
-Encoding utf8



Write-Host "[4/5] Creating Realm Selection UI..."

@"
import {

CivilizationRealms

}

from "./RealmRegistry";


export function RealmSelectionPanel(){

return (

<section

data-testid="realm-selection-panel"

className="realm-selection-panel"

>

{

CivilizationRealms.map(
realm =>

<div

key={
realm.id
}

className="realm-node"

>

{realm.name}

</div>

)

}

</section>

);

}
"@ | Out-File `
"$root/RealmSelectionPanel.tsx" `
-Encoding utf8



Write-Host "[5/5] Build validation..."

npm run build


Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-023 PASS"
Write-Host " Realm Selection Layer Ready"
Write-Host "============================================"