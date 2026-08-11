$ErrorActionPreference = "Stop"

$root="src/ui/civilization/memory"
$test="$root/tests"


New-Item $root -ItemType Directory -Force | Out-Null
New-Item $test -ItemType Directory -Force | Out-Null



@'
export interface MemoryRiverState {

    streamId:string;

    memoryDepth:string;

    learningFlow:string;

    evolutionSignal:string;

    status:string;

}
'@ | Set-Content `
"$root/MemoryRiverState.ts" `
-Encoding UTF8



@'
export function MemoryStreamNode(){

    return (

        <div
            data-testid="memory-stream-node"
            className="memory-stream-node"
        >

            ◇ Memory Stream

        </div>

    );

}
'@ | Set-Content `
"$root/MemoryStreamNode.tsx" `
-Encoding UTF8



@'
import {
MemoryStreamNode
}
from "./MemoryStreamNode";


export function CivilizationMemoryRiver(){


    return (

        <section
            data-testid="civilization-memory-river"
            className="civilization-memory-river"
        >


            <MemoryStreamNode />


        </section>

    );


}
'@ | Set-Content `
"$root/CivilizationMemoryRiver.tsx" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
CivilizationMemoryRiver
}
from "../CivilizationMemoryRiver";


describe(
"MCK-CIV-VIS-007 Civilization Intelligence Memory River",
()=>{


it(
"should render memory visualization layer",
()=>{


const river =
CivilizationMemoryRiver();


expect(
river.props["data-testid"]
)
.toBe(
"civilization-memory-river"
);


}


);


});
'@ | Set-Content `
"$test/CivilizationMemoryRiver.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================"
Write-Host "MCK-CIV-VIS-007 COMPLETE"
Write-Host "Memory River Layer Created"
Write-Host "======================================"