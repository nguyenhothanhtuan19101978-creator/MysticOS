$ErrorActionPreference = "Stop"

$root = "src/ui/civilization/avatar"
$testRoot = "$root/tests"


New-Item `
    $root `
    -ItemType Directory `
    -Force | Out-Null


New-Item `
    $testRoot `
    -ItemType Directory `
    -Force | Out-Null



@'
export interface IntelligenceAvatarState {

    avatarId:
        string;


    intelligence:
        string;


    awareness:
        string;


    presence:
        string;


    status:
        string;

}
'@ | Set-Content `
"$root/IntelligenceAvatarState.ts" `
-Encoding UTF8



@'
export function IntelligenceCoreNode() {


    return (

        <section
            data-testid="intelligence-core-node"
        >

            ◉ Intelligence Core Node

        </section>

    );

}
'@ | Set-Content `
"$root/IntelligenceCoreNode.tsx" `
-Encoding UTF8



@'
export function IntelligencePresenceAura() {


    return (

        <section
            data-testid="intelligence-presence-aura"
        >

            ✦ Living Intelligence Aura

        </section>

    );

}
'@ | Set-Content `
"$root/IntelligencePresenceAura.tsx" `
-Encoding UTF8



@'
import {
    IntelligenceCoreNode
}
from "./IntelligenceCoreNode";


import {
    IntelligencePresenceAura
}
from "./IntelligencePresenceAura";


export function MysticOSLivingIntelligenceAvatar() {


    return (

        <section
            data-testid="living-intelligence-avatar"
        >

            <IntelligenceCoreNode />

            <IntelligencePresenceAura />

        </section>

    );

}
'@ | Set-Content `
"$root/MysticOSLivingIntelligenceAvatar.tsx" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    MysticOSLivingIntelligenceAvatar
}
from "../MysticOSLivingIntelligenceAvatar";


describe(
    "MCK-CIV-VIS-006 Living Intelligence Avatar Layer",
    () => {


        it(
            "should create intelligence avatar surface",
            () => {


                const avatar =
                    MysticOSLivingIntelligenceAvatar();



                expect(
                    avatar.props["data-testid"]
                )
                .toBe(
                    "living-intelligence-avatar"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/LivingIntelligenceAvatar.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-006 COMPLETE"
Write-Host "MysticOS Living Intelligence Avatar Layer Created"
Write-Host "======================================================"