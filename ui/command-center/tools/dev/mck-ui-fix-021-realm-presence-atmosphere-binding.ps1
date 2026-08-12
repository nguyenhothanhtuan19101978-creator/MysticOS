$ErrorActionPreference = "Stop"

$base = "src/ui/mystic-space/realm-presence"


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
    MysticRealmPresenceAtmosphereField
}
from "./MysticRealmPresenceAtmosphereField";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticRealmPresenceAtmosphereBinding({

    arrival

}:Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <div

            data-realm-presence-binding="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmPresenceAtmosphereField

                realmId={arrival.realmId}

            />

        </div>

    );

}
'@ | Set-Content `
"$base/MysticRealmPresenceAtmosphereBinding.tsx"



@'
interface Props {

    realmId:
        string;

}


export function MysticRealmPresenceAtmosphereField({

    realmId

}:Props){


    return (

        <div

            data-realm-atmosphere-field="true"

            data-realm-id={realmId}

        >

            <div

                data-presence-state="active"

            >

                Living Presence Atmosphere

            </div>


        </div>

    );

}
'@ | Set-Content `
"$base/MysticRealmPresenceAtmosphereField.tsx"



@'
export {

    MysticRealmPresenceAtmosphereBinding

}
from "./MysticRealmPresenceAtmosphereBinding";
'@ | Set-Content `
"$base/index.ts"



Write-Host ""
Write-Host "================================"
Write-Host "MCK-UI-FIX-021 CREATED"
Write-Host "Realm Presence Atmosphere Binding"
Write-Host "================================"