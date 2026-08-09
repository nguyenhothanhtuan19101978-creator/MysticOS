import {

    FounderZone

}
from "../zones/FounderZone";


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


import {

    EvolutionZone

}
from "../zones/EvolutionZone";



export function MysticCommandSpace(){



    return (

        <main


            style={{


                display:

                    "grid",



                gap:

                    "24px",



                padding:

                    "32px"



            }}

        >


            <FounderZone />


            <RuntimeZone />


            <IntelligenceZone />


            <GovernanceZone />


            <EvolutionZone />


        </main>

    );

}