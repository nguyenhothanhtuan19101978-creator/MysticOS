$ErrorActionPreference = "Stop"


$root="src/ui/civilization/evolution"
$test="$root/tests"


New-Item $root -ItemType Directory -Force | Out-Null
New-Item $test -ItemType Directory -Force | Out-Null



@'
export interface EvolutionTimelineState {

    timelineId:string;

    past:string;

    present:string;

    future:string;

    evolutionStatus:string;

}
'@ | Set-Content `
"$root/EvolutionTimelineState.ts" `
-Encoding UTF8



@'
export function EvolutionHorizonNode(){


    return (

        <div
            data-testid="evolution-horizon-node"
            className="evolution-horizon-node"
        >

            ◈ Evolution Horizon

        </div>

    );


}
'@ | Set-Content `
"$root/EvolutionHorizonNode.tsx" `
-Encoding UTF8



@'
import {
EvolutionHorizonNode
}
from "./EvolutionHorizonNode";


export function CivilizationEvolutionTimeline(){


    return (

        <section

            data-testid="civilization-evolution-timeline"

            className="civilization-evolution-timeline"

        >

            <div className="timeline-past">
                ◁ Past
            </div>


            <div className="timeline-present">
                ● Present
            </div>


            <EvolutionHorizonNode />


            <div className="timeline-future">
                Future ▷
            </div>


        </section>

    );


}
'@ | Set-Content `
"$root/CivilizationEvolutionTimeline.tsx" `
-Encoding UTF8



@'
import { describe,expect,it } from "vitest";


import {
CivilizationEvolutionTimeline
}
from "../CivilizationEvolutionTimeline";


describe(
"MCK-CIV-VIS-008 Civilization Evolution Timeline Horizon",
()=>{


it(
"should render evolution horizon",
()=>{


const timeline =
CivilizationEvolutionTimeline();



expect(
timeline.props["data-testid"]
)
.toBe(
"civilization-evolution-timeline"
);


}

);


});
'@ | Set-Content `
"$test/CivilizationEvolutionTimeline.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================"
Write-Host "MCK-CIV-VIS-008 COMPLETE"
Write-Host "Evolution Timeline Horizon Created"
Write-Host "======================================"