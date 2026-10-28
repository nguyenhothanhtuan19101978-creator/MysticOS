$ErrorActionPreference = "Stop"

$base = "src/ui/mystic-space/realm-interaction-runtime"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $base | Out-Null



@'
import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticRealmPresenceInteractionRuntimeBinding({

    arrival

}: Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <div

            data-realm-runtime-binding="true"

            data-realm-id={arrival.realmId}

        >

            <span

                data-interaction-runtime="connected"

            >

                Realm Interaction Runtime Connected

            </span>


        </div>

    );

}
'@ | Set-Content `
"$base/MysticRealmPresenceInteractionRuntimeBinding.tsx"



@'
export {

    MysticRealmPresenceInteractionRuntimeBinding

}
from "./MysticRealmPresenceInteractionRuntimeBinding";
'@ | Set-Content `
"$base/index.ts"



Write-Host ""
Write-Host "================================"
Write-Host "MCK-UI-FIX-023 CREATED"
Write-Host "Realm Presence Interaction Runtime Binding"
Write-Host "================================"