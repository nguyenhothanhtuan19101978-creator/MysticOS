$ErrorActionPreference = "Stop"

$base = "src/ui/mystic-space/realm-identity"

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
    MysticRealmIdentityFrame
}
from "./MysticRealmIdentityFrame";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}


export function MysticRealmIdentitySpatialComposition({

    arrival

}: Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <div

            data-realm-identity-space="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmIdentityFrame

                realmId={arrival.realmId}

            />

        </div>

    );

}
'@ | Set-Content `
"$base/MysticRealmIdentitySpatialComposition.tsx"



@'
interface Props {

    realmId:
        string;

}


export function MysticRealmIdentityFrame({

    realmId

}:Props){


    return (

        <section

            data-realm-identity-frame="true"

        >

            <header>

                {realmId}

            </header>


            <div

                data-realm-presence-anchor="true"

            >

                Realm Spatial Identity

            </div>


        </section>

    );

}
'@ | Set-Content `
"$base/MysticRealmIdentityFrame.tsx"



@'
export {

    MysticRealmIdentitySpatialComposition

}
from "./MysticRealmIdentitySpatialComposition";
'@ | Set-Content `
"$base/index.ts"



Write-Host ""
Write-Host "================================"
Write-Host "MCK-UI-FIX-020 CREATED"
Write-Host "Realm Identity Spatial Composition"
Write-Host "================================"