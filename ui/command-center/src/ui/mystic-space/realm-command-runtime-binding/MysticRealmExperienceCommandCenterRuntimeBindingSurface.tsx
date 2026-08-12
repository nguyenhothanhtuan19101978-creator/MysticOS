import {

    MysticRealmExperienceUnifiedCommandCenterSurface

}
from "../realm-unified-command-center";



interface Props {

    realmId:
        string;


    runtimeState:
        string;

}



export function MysticRealmExperienceCommandCenterRuntimeBindingSurface({

    realmId,

    runtimeState

}: Props){


    return (

        <section

            data-realm-command-runtime-binding="true"

        >

            <MysticRealmExperienceUnifiedCommandCenterSurface

                realmId={realmId}

                commandState={runtimeState}

            />


        </section>

    );

}
