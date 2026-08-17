#
# MCK-FOUNDER-SPACE-001
#
# Founder Sanctum Visual Foundation
#
# Layer:
# MysticOS Spatial Founder Domain
#
# MUST NOT:
# - runtime execution
# - governance decision
# - persistence
#

Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-FOUNDER-SPACE-001"
Write-Host " Founder Sanctum Visual Foundation"
Write-Host "=============================================="
Write-Host ""


$base =
"src\ui\mystic-space\founder"


New-Item `
    -ItemType Directory `
    -Force `
    -Path $base |
    Out-Null



@'
export function FounderGenesisMark(){

    return (

        <section
            data-founder-genesis="true"
        >

            <h1>
                🏛 MysticOS Civilization Origin
            </h1>


            <h2>
                Founder Genesis Mark
            </h2>


            <p>
                THÁNH ĐIỆN THẦN BÍ
            </p>


            <strong>
                ACTIVE
            </strong>

        </section>

    );

}
'@ |
Set-Content `
"$base\FounderGenesisMark.tsx"



@'
export function FounderPresence(){

    return (

        <section
            data-founder-presence="true"
        >

            <h2>
                FOUNDER PRESENCE
            </h2>


            <p>
                Founder State: ACTIVE
            </p>


            <p>
                Awareness: CONNECTED
            </p>


        </section>

    );

}
'@ |
Set-Content `
"$base\FounderPresence.tsx"



@'
import {
    FounderGenesisMark
}
from "./FounderGenesisMark";


import {
    FounderPresence
}
from "./FounderPresence";



export function FounderSanctum(){

    return (

        <section

            data-founder-sanctum="true"

            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                padding:"32px"

            }}

        >


            <FounderGenesisMark />


            <FounderPresence />


        </section>

    );

}
'@ |
Set-Content `
"$base\FounderSanctum.tsx"



$founderZone =
"src\ui\mystic-space\zones\FounderZone.tsx"


if(Test-Path $founderZone){

$content =
Get-Content $founderZone -Raw


if(
$content -notmatch
"FounderSanctum"
){

$content =
$content.Replace(
'import',
'import { FounderSanctum } from "../founder/FounderSanctum";`r`n`r`nimport'
)


$content =
$content.Replace(
'</>',
'<FounderSanctum />`r`n`r`n</>'
)


Set-Content `
$founderZone `
$content

}

}



Write-Host ""
Write-Host "FOUNDER SANCTUM FOUNDATION CREATED"
Write-Host ""