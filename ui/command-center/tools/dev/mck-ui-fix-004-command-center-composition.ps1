Write-Host "=== MCK UI FIX 004 COMMAND CENTER COMPOSITION ==="


@'
import {
MysticCommandSpace
} from "./MysticCommandSpace";

import {
MysticLegacyBridge
} from "../surface/MysticLegacyBridge";


interface Props {

legacy?: React.ReactNode;

}


export function MysticCommandCenter({

legacy

}:Props){

return (

<section

data-command-center="true"

style={{

position:"relative",

width:"100%",

display:"flex",

flexDirection:"column",

gap:"24px",

padding:"24px",

boxSizing:"border-box",

background:
"linear-gradient(180deg,rgba(10,15,35,.95),rgba(2,4,12,.95))",

borderRadius:"24px",

border:
"1px solid rgba(120,160,255,.25)",

color:"#ffffff"

}}

>


<header

style={{

textAlign:"center",

paddingBottom:"12px"

}}

>

<h2

style={{

fontSize:"34px",

letterSpacing:"3px",

margin:0

}}

>

🌌 MysticOS Command Center

</h2>


<p

style={{

opacity:.75

}}

>

Constitution controlled runtime surface

</p>


</header>



<MysticCommandSpace />



<MysticLegacyBridge

enabled={false}

>

{legacy}

</MysticLegacyBridge>


</section>

);

}
'@ | Set-Content `
src/ui/mystic-space/layout/MysticCommandCenter.tsx `
-Encoding UTF8



@'
export function MysticCommandSpace(){

return (

<section

data-command-space="true"

style={{

display:"grid",

gridTemplateColumns:
"repeat(auto-fit,minmax(260px,1fr))",

gap:"20px",

width:"100%"

}}

>

<div>

Founder Zone

</div>

<div>

Runtime Zone

</div>

<div>

Intelligence Zone

</div>

<div>

Governance Zone

</div>

<div>

Evolution Zone

</div>

<div>

Strategic Planning Zone

</div>


</section>

);

}
'@ | Set-Content `
src/ui/mystic-space/layout/MysticCommandSpace.tsx `
-Encoding UTF8



@'
import {
useEffect,
useState
} from "react";


import type {
StrategicPlanningWorldStateProjection
}
from "../../../core/world/constitution/StrategicPlanningWorldStateProjectionContract";


import {
strategicPlanningWorldStateProjectionSignal
}
from "../../../core/world/constitution/StrategicPlanningWorldStateProjectionSignal";


export function StrategicPlanningZone(){


const [
state,
setState
]=useState<StrategicPlanningWorldStateProjection>(
()=>strategicPlanningWorldStateProjectionSignal.getSnapshot()
);


useEffect(()=>{

return strategicPlanningWorldStateProjectionSignal.subscribe(
setState
);

},[]);



return (

<section

data-mystic-zone="strategic-planning"

style={{

padding:"24px",

borderRadius:"20px",

background:
"rgba(15,25,55,.75)",

border:
"1px solid rgba(140,170,255,.35)",

color:"#ffffff",

display:"grid",

gap:"14px"

}}

>

<h3>

Strategic Planning

</h3>


<p>

World State Projection

</p>


<strong>

{state.totalPlans}

</strong>


<span>

Total Plans

</span>


</section>

);

}
'@ | Set-Content `
src/ui/mystic-space/zones/StrategicPlanningZone.tsx `
-Encoding UTF8



Write-Host "=== COMPLETE MCK UI FIX 004 ==="