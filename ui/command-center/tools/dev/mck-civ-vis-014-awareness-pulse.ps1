$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host "🏛 MCK-CIV-VIS-014"
Write-Host "Civilization Awareness Pulse"
Write-Host "Creating Awareness Layer..."
Write-Host "=============================================="
Write-Host ""


$root = "src/ui/civilization/awareness"
$test = "$root/tests"


New-Item -ItemType Directory -Force -Path $root | Out-Null
New-Item -ItemType Directory -Force -Path $test | Out-Null



@'
export interface AwarenessFieldState {

    fieldId: string;

    pulseLevel: number;

    intelligenceActivity: string;

    awarenessStatus: string;

}
'@ | Set-Content `
"$root/AwarenessFieldState.ts" `
-Encoding UTF8




@'
export interface IntelligenceHeartbeatProps {

    level:number;

}



export function IntelligenceHeartbeat(
{
level
}: IntelligenceHeartbeatProps
){


return (

<div

data-testid="intelligence-heartbeat"

data-level={level}

>

◉

</div>


);


}
'@ | Set-Content `
"$root/IntelligenceHeartbeat.tsx" `
-Encoding UTF8





@'
import {
IntelligenceHeartbeat
}
from "./IntelligenceHeartbeat";



export function CivilizationAwarenessPulse(){


return (

<section

data-testid="civilization-awareness-pulse"

className="civilization-awareness-pulse"

>


<div>

✨ Civilization Awareness Pulse

</div>



<IntelligenceHeartbeat

level={1}

/>



</section>


);


}
'@ | Set-Content `
"$root/CivilizationAwarenessPulse.tsx" `
-Encoding UTF8





@'
import {
describe,
expect,
it
}
from "vitest";


import {
CivilizationAwarenessPulse
}
from "../CivilizationAwarenessPulse";



describe(
"MCK-CIV-VIS-014 Civilization Awareness Pulse",
()=>{


it(
"should render awareness pulse",
()=>{


const pulse =
CivilizationAwarenessPulse();



expect(
pulse.props["data-testid"]
)
.toBe(
"civilization-awareness-pulse"
);


});


});
'@ | Set-Content `
"$test/CivilizationAwarenessPulse.test.tsx" `
-Encoding UTF8




Write-Host ""
Write-Host "=============================================="
Write-Host "✅ MCK-CIV-VIS-014 COMPLETE"
Write-Host "Civilization Awareness Pulse Created"
Write-Host "=============================================="