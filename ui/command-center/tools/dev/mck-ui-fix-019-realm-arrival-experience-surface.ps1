$ErrorActionPreference = "Stop"

$root = Get-Location

$base = "src/ui/mystic-space/realm-arrival"

New-Item -ItemType Directory -Force -Path $base | Out-Null


@'
import type {
    MysticOSRealmArrivalState
}
from "../../../core/agent/domain/manifestation/presence/MysticOSRealmArrivalState";

import {
    MysticRealmArrivalIdentity
}
from "./MysticRealmArrivalIdentity";

import {
    MysticRealmArrivalAtmosphere
}
from "./MysticRealmArrivalAtmosphere";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}


export function MysticRealmArrivalSurface({

    arrival

}: Props){

    if(!arrival.arrived){

        return null;

    }


    return (

        <section

            data-realm-arrival-surface="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmArrivalAtmosphere />

            <MysticRealmArrivalIdentity

                arrival={arrival}

            />

        </section>

    );

}
'@ | Set-Content "$base/MysticRealmArrivalSurface.tsx"



@'
import type {
    MysticOSRealmArrivalState
}
from "../../../core/agent/domain/manifestation/presence/MysticOSRealmArrivalState";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}


export function MysticRealmArrivalIdentity({

    arrival

}: Props){

    return (

        <div

            data-realm-arrival-identity="true"

        >

            <h2>

                {arrival.realmId}

            </h2>


            <p>

                Realm Presence Established

            </p>


            <span>

                Arrival State:

                {" "}

                {String(arrival.arrived)}

            </span>


        </div>

    );

}
'@ | Set-Content "$base/MysticRealmArrivalIdentity.tsx"



@'
export function MysticRealmArrivalAtmosphere(){

    return (

        <div

            data-realm-arrival-atmosphere="true"

        >

            <div

                data-realm-light="active"

            />


            <div

                data-realm-field="stable"

            />


        </div>

    );

}
'@ | Set-Content "$base/MysticRealmArrivalAtmosphere.tsx"



@'
export {

    MysticRealmArrivalSurface

}
from "./MysticRealmArrivalSurface";
'@ | Set-Content "$base/index.ts"



Write-Host ""
Write-Host "================================="
Write-Host "MCK-UI-FIX-019 CREATED"
Write-Host "Realm Arrival Experience Surface"
Write-Host "================================="