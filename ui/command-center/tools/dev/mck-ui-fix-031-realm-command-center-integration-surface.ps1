$ErrorActionPreference = "Stop"

$base = "src/ui/mystic-space/realm-command"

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

    MysticRealmUnifiedConsciousnessExperienceSurface

}
from "../realm-consciousness";



interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticRealmCommandCenterIntegrationSurface({

    arrival

}: Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <section

            data-realm-command-integration="true"

        >

            <MysticRealmUnifiedConsciousnessExperienceSurface

                realmId={arrival.realmId}

                consciousnessState="active"

            />


        </section>

    );

}
'@ | Set-Content `
"$base/MysticRealmCommandCenterIntegrationSurface.tsx"



@'
export {

    MysticRealmCommandCenterIntegrationSurface

}
from "./MysticRealmCommandCenterIntegrationSurface";
'@ | Set-Content `
"$base/index.ts"



Write-Host ""
Write-Host "================================"
Write-Host "MCK-UI-FIX-031 CREATED"
Write-Host "Realm Command Center Integration Surface"
Write-Host "================================"