import {

    MysticRealmExperienceUnifiedAwarenessCommandSurface

}
from "../realm-awareness-command";



interface Props {

    realmId:
        string;


    awarenessState:
        string;

}



export function MysticRealmExperienceConsciousnessCommandCenterBindingSurface({

    realmId,

    awarenessState

}: Props){


    return (

        <section

            data-realm-consciousness-command-binding="true"

        >

            <MysticRealmExperienceUnifiedAwarenessCommandSurface

                realmId={realmId}

                awarenessState={awarenessState}

            />


        </section>

    );

}
