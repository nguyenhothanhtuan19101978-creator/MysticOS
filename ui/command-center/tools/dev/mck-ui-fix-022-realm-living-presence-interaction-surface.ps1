$ErrorActionPreference = "Stop"

$base = "src/ui/mystic-space/realm-interaction"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $base | Out-Null



@'
import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";

import {
    MysticRealmInteractionAnchor
}
from "./MysticRealmInteractionAnchor";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticRealmLivingPresenceInteractionSurface({

    arrival

}:Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <section

            data-realm-interaction-surface="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmInteractionAnchor

                realmId={arrival.realmId}

            />

        </section>

    );

}
'@ | Set-Content `
"$base/MysticRealmLivingPresenceInteractionSurface.tsx"



@'
interface Props {

    realmId:
        string;

}



export function MysticRealmInteractionAnchor({

    realmId

}:Props){


    return (

        <div

            data-realm-interaction-anchor="true"

            data-realm-id={realmId}

        >

            <span

                data-presence-channel="ready"

            >

                Living Presence Interaction Ready

            </span>


        </div>

    );

}
'@ | Set-Content `
"$base/MysticRealmInteractionAnchor.tsx"



@'
export {

    MysticRealmLivingPresenceInteractionSurface

}
from "./MysticRealmLivingPresenceInteractionSurface";
'@ | Set-Content `
"$base/index.ts"



Write-Host ""
Write-Host "================================"
Write-Host "MCK-UI-FIX-022 CREATED"
Write-Host "Realm Living Presence Interaction Surface"
Write-Host "================================"