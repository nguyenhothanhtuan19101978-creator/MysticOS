Write-Host "=== MCK UI FIX 003 TEMPLE VISUAL HIERARCHY ==="

$root = Get-Location

Write-Host "[1] Updating MysticCommandSpace layout"

@'
import {
FounderZone
} from "../zones/FounderZone";

import {
RuntimeZone
} from "../zones/RuntimeZone";

import {
IntelligenceZone
} from "../zones/IntelligenceZone";

import {
GovernanceZone
} from "../zones/ GovernanceZone";

import {
EvolutionZone
} from "../zones/EvolutionZone";

import {
StrategicPlanningZone
} from "../zones/StrategicPlanningZone";


export function MysticCommandSpace(){

    return (

        <section

            data-mystic-command-space="true"

            style={{

                width:"100%",

                display:"grid",

                gridTemplateColumns:
                    "repeat(3, minmax(220px,1fr))",

                gap:"20px",

                padding:"20px",

                boxSizing:"border-box",

                overflow:"visible"

            }}

        >

            <FounderZone />

            <RuntimeZone />

            <IntelligenceZone />

            <GovernanceZone />

            <EvolutionZone />

            <StrategicPlanningZone />

        </section>

    );

}
'@ | Set-Content `
src/ui/mystic-space/layout/MysticCommandSpace.tsx `
-Encoding UTF8


Write-Host "[2] Updating TempleShell hierarchy"


@'
import type {
ReactNode
} from "react";

import {
TempleAtmosphere
} from "../TempleAtmosphere";


interface Props {

title:string;

state:string;

children:ReactNode;

}


export function TempleShell({

title,

state,

children

}:Props){

return (

<section

data-temple-shell="dashboard"

style={{

position:"relative",

width:"100%",

minHeight:"100vh",

display:"flex",

flexDirection:"column",

background:
"radial-gradient(circle at center,#18204a,#050816 55%,#02030a)",

color:"#ffffff"

}}

>

<TempleAtmosphere />


<header

style={{

padding:"24px",

zIndex:2

}}

>

<h1

style={{

fontSize:"42px",

letterSpacing:"6px",

textAlign:"center"

}}

>

🏛 {title}

</h1>


<div

style={{

textAlign:"center",

opacity:.8

}}

>

{state}

</div>


</header>



<div

style={{

flex:1,

zIndex:2,

display:"flex",

flexDirection:"column",

gap:"24px",

padding:"24px"

}}

>

{children}

</div>


</section>

);

}
'@ | Set-Content `
src/ui/temple/components/TempleShell.tsx `
-Encoding UTF8


Write-Host "[3] Updating TempleWorld"


@'
import {
TempleRoom
} from "./TempleRoom";


interface Props {

areas:
{

id:string;

name:string;

symbol:string;

status:string;

}[];

}


export function TempleWorld({

areas

}:Props){

return (

<section

style={{

width:"100%",

display:"grid",

gap:"20px"

}}

>

<h2

style={{

fontSize:"28px",

letterSpacing:"2px"

}}

>

🌌 Không Gian Thánh Điện

</h2>


{

areas.map(area=>(

<TempleRoom

key={area.id}

symbol={area.symbol}

name={area.name}

description="Khu vực trong Thánh Điện Thần Bí"

status={area.status}

/>

))

}


</section>

);

}
'@ | Set-Content `
src/ui/temple/spatial/TempleWorld.tsx `
-Encoding UTF8



Write-Host "=== COMPLETE ==="