import {
    FounderGenesisSeal
}
from "../../civilization/identity/FounderGenesisSeal";


import {
    useFounderPresence
}
from "./runtime/useFounderPresence";


import "./FounderPresenceSurface.css";



export function FounderPresenceSurface(){


    const presence =
        useFounderPresence();



    return (

        <section

            data-testid="founder-presence-surface"

            data-founder-state={
                presence.presence
            }

            className="founder-presence-surface"

        >

            {
                presence.active && (

                    <FounderGenesisSeal />

                )
            }


        </section>

    );

}