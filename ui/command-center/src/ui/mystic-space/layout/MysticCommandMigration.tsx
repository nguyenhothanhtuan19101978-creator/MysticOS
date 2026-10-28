import {

    RuntimeZone

}
from "../zones/RuntimeZone";


import {

    IntelligenceZone

}
from "../zones/IntelligenceZone";


import {

    GovernanceZone

}
from "../zones/GovernanceZone";


interface Props {


    children:

        React.ReactNode;

}



export function MysticCommandMigration({

    children

}:Props){


    return (

        <section


            data-mystic-command-space="migration"


            style={{


                display:

                    "grid",



                gap:

                    "24px"

            }}

        >

            <RuntimeZone />


            <IntelligenceZone />


            <GovernanceZone />


            {children}


        </section>

    );

}