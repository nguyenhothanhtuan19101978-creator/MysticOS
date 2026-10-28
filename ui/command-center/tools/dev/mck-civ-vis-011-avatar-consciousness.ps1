$ErrorActionPreference="Stop"


$root="src/ui/civilization/avatar"
$test="$root/tests"


New-Item $root -ItemType Directory -Force | Out-Null
New-Item $test -ItemType Directory -Force | Out-Null



@'
export interface AvatarConsciousnessState {


    avatarId:string;


    awarenessLevel:string;


    presenceState:string;


    consciousnessStatus:string;


}
'@ | Set-Content `
"$root/AvatarConsciousnessState.ts" `
-Encoding UTF8



@'
export function AvatarCore(){


return (

<div

data-testid="civilization-avatar-core"

className="civilization-avatar-core"

>


✦


</div>


);


}
'@ | Set-Content `
"$root/AvatarCore.tsx" `
-Encoding UTF8




@'
import {
AvatarCore
}
from "./AvatarCore";


export function CivilizationAvatarPresence(){



return (


<section


data-testid="civilization-avatar-presence"


className="civilization-avatar-presence"


>


<AvatarCore />


<div className="avatar-awareness">


MysticOS Conscious Presence


</div>



<div className="avatar-state">


Awareness Active


</div>



</section>


);



}
'@ | Set-Content `
"$root/CivilizationAvatarPresence.tsx" `
-Encoding UTF8





@'
import {
describe,
expect,
it
}
from "vitest";


import {
CivilizationAvatarPresence
}
from "../CivilizationAvatarPresence";


describe(
"MCK-CIV-VIS-011 Civilization Avatar Consciousness",
()=>{


it(
"should render avatar presence layer",
()=>{


const avatar =
CivilizationAvatarPresence();



expect(
avatar.props["data-testid"]
)
.toBe(
"civilization-avatar-presence"
);


});


});
'@ | Set-Content `
"$test/CivilizationAvatarPresence.test.tsx"



Write-Host ""
Write-Host "================================="
Write-Host "MCK-CIV-VIS-011 COMPLETE"
Write-Host "Avatar Consciousness Layer Created"
Write-Host "================================="