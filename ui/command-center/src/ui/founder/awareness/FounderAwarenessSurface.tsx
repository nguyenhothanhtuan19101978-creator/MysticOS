import type {

    FounderIntelligenceContract

}
from "../intelligence/FounderIntelligenceContract";



interface Props {


    intelligence:

        FounderIntelligenceContract;

}



export function FounderAwarenessSurface({

    intelligence

}:Props){



    return (

        <section


            data-founder-awareness={

                intelligence.mode

            }


            style={{


                border:

                    "1px solid rgba(255,215,0,0.5)",



                padding:

                    "24px",



                borderRadius:

                    "20px"

            }}

        >

            <h3>

                Founder Intelligence

            </h3>


            <p>

                Mode:

                {" "}

                {intelligence.mode}

            </p>


            <p>

                Awareness:

                {" "}

                {intelligence.awarenessLevel}

            </p>


        </section>

    );

}