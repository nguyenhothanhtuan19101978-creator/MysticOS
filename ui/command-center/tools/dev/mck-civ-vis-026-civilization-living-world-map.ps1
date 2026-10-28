# ============================================================
# MCK-CIV-VIS-026
# Civilization Living World Map
#
# MysticOS Civilization Spatial Evolution
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-026"
Write-Host " Civilization Living World Map"
Write-Host "============================================"
Write-Host ""


$root = "src/ui/civilization/worldmap"


Write-Host "[1/5] Creating world map architecture..."

New-Item `
    -ItemType Directory `
    -Force `
    "$root/tests" |
    Out-Null



Write-Host "[2/5] Creating world map state..."


@"
export type RealmDiscoveryState =

    | "LOCKED"
    | "DISCOVERED"
    | "ACTIVE";


export interface CivilizationRealmNode {

    id:string;

    name:string;

    position:{
        x:number;
        y:number;
    };

    state:RealmDiscoveryState;

}



export const CivilizationWorldNodes:

CivilizationRealmNode[] =

[

{

id:
"founder",

name:
"🏛 Founder Sanctum",

position:
{
x:50,
y:50
},

state:
"ACTIVE"

},

{

id:
"intelligence",

name:
"🧠 Intelligence Realm",

position:
{
x:30,
y:35
},

state:
"DISCOVERED"

},

{

id:
"memory",

name:
"🌊 Memory River",

position:
{
x:70,
y:40
},

state:
"DISCOVERED"

},

{

id:
"evolution",

name:
"🚀 Evolution Horizon",

position:
{
x:50,
y:20
},

state:
"LOCKED"

}

];
"@ | Out-File `
"$root/WorldMapState.ts" `
-Encoding utf8



Write-Host "[3/5] Creating Realm Node..."


@"
import type {

CivilizationRealmNode

}

from "./WorldMapState";


interface Props {

realm:CivilizationRealmNode;

}


export function RealmNode(
{
realm
}:Props
){

return (

<div

data-testid="realm-node"

className="realm-node"

data-state={
realm.state
}

style={

{

left:
realm.position.x + "%",

top:
realm.position.y + "%"

}

}

>

{realm.name}

</div>

);

}
"@ | Out-File `
"$root/RealmNode.tsx" `
-Encoding utf8



Write-Host "[4/5] Creating Living World Map..."


@"
import {

CivilizationWorldNodes

}

from "./WorldMapState";


import {

RealmNode

}

from "./RealmNode";



export function CivilizationWorldMap(){


return (

<section

data-testid="civilization-world-map"

className="civilization-world-map"

>


{

CivilizationWorldNodes.map(

realm =>

<RealmNode

key={
realm.id
}

realm={
realm
}

/>

)

}


</section>

);


}
"@ | Out-File `
"$root/CivilizationWorldMap.tsx" `
-Encoding utf8



Write-Host "[5/5] Build validation..."

npm run build


Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-026 PASS"
Write-Host " Civilization Living World Map Ready"
Write-Host "============================================"