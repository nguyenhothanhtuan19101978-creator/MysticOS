$ErrorActionPreference="Stop"


$root="src/ui/civilization/intelligence"
$test="$root/tests"


New-Item $root -ItemType Directory -Force | Out-Null
New-Item $test -ItemType Directory -Force | Out-Null



@'
export interface IntelligenceConstellationState {

    constellationId:string;

    intelligenceNodes:number;

    activeNodes:string[];

    stability:string;

}
'@ | Set-Content `
"$root/IntelligenceConstellationState.ts" `
-Encoding UTF8



@'
export function IntelligenceStarNode(){

    return (

        <div
            data-testid="intelligence-star-node"
            className="intelligence-star-node"
        >

            ✦ Intelligence Node

        </div>

    );

}
'@ | Set-Content `
"$root/IntelligenceStarNode.tsx" `
-Encoding UTF8



@'
import {
IntelligenceStarNode
}
from "./IntelligenceStarNode";


export function CivilizationIntelligenceConstellation(){


return (

<section

data-testid="civilization-intelligence-constellation"

className="civilization-intelligence-constellation"

>


<div className="constellation-orbit">


<IntelligenceStarNode />


</div>


<div className="constellation-node agent">
    ✦ Agent
</div>


<div className="constellation-node capability">
    ✦ Capability
</div>


<div className="constellation-node decision">
    ✦ Decision
</div>


<div className="constellation-node learning">
    ✦ Learning
</div>


</section>

);


}
'@ | Set-Content `
"$root/CivilizationIntelligenceConstellation.tsx" `
-Encoding UTF8



@'
import {describe,expect,it} from "vitest";


import {
CivilizationIntelligenceConstellation
}
from "../CivilizationIntelligenceConstellation";


describe(
"MCK-CIV-VIS-009 Intelligence Constellation",
()=>{


it(
"should render intelligence constellation",
()=>{


const surface =
CivilizationIntelligenceConstellation();


expect(
surface.props["data-testid"]
)
.toBe(
"civilization-intelligence-constellation"
);


});


});
'@ | Set-Content `
"$test/CivilizationIntelligenceConstellation.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "================================="
Write-Host "MCK-CIV-VIS-009 COMPLETE"
Write-Host "Intelligence Constellation Created"
Write-Host "================================="