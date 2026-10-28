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
