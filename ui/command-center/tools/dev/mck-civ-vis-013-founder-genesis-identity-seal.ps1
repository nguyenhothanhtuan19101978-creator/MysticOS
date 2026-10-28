$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host "🏛 MCK-CIV-VIS-013"
Write-Host "Founder Genesis Identity Seal"
Write-Host "Creating Civilization Identity Layer..."
Write-Host "=============================================="
Write-Host ""


$root = "src/ui/civilization/identity"
$test = "$root/tests"


New-Item -ItemType Directory -Force -Path $root | Out-Null
New-Item -ItemType Directory -Force -Path $test | Out-Null



@'
export interface CivilizationIdentityState {

    identityId: string;

    founderName: string;

    signatureType: string;

    visibility: string;

    status: string;

}
'@ | Set-Content `
"$root/CivilizationIdentityState.ts" `
-Encoding UTF8





@'
export interface GenesisSignatureProps {

    name: string;

    title?: string;

}



export function GenesisSignature(
{
name,
title = "Founder Genesis"
}: GenesisSignatureProps
){


return (

<div

data-testid="genesis-signature"

className="genesis-signature"

>


<div>

{name}

</div>


<div>

{title}

</div>


</div>

);


}
'@ | Set-Content `
"$root/GenesisSignature.tsx" `
-Encoding UTF8





@'
import {
GenesisSignature
}
from "./GenesisSignature";



export function FounderGenesisSeal(){


return (

<section

data-testid="founder-genesis-seal"

className="founder-genesis-seal"

>


<div>

🏛 MysticOS Civilization Origin

</div>



<GenesisSignature

name="NGUYỄN HỒ THANH TUẤN"

title="Founder Genesis Mark"

/>



</section>


);


}
'@ | Set-Content `
"$root/FounderGenesisSeal.tsx" `
-Encoding UTF8






@'
import {
describe,
expect,
it
}
from "vitest";


import {
FounderGenesisSeal
}
from "../FounderGenesisSeal";



describe(
"MCK-CIV-VIS-013 Founder Genesis Identity Seal",
()=>{


it(
"should render founder genesis identity",
()=>{


const seal =
FounderGenesisSeal();



expect(
seal.props["data-testid"]
)
.toBe(
"founder-genesis-seal"
);


});


});
'@ | Set-Content `
"$test/FounderGenesisSeal.test.tsx" `
-Encoding UTF8





Write-Host ""
Write-Host "=============================================="
Write-Host "✅ MCK-CIV-VIS-013 COMPLETE"
Write-Host "Founder Genesis Identity Seal Created"
Write-Host "=============================================="