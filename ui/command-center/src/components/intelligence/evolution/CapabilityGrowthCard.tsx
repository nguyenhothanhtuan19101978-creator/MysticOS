// src/components/intelligence/evolution/CapabilityGrowthCard.tsx



export interface CapabilityGrowth {


    id:string;


    capability:string;


    learning:string;


    improvement:number;


    cycle:number;


}







interface Props {


    growth:CapabilityGrowth;


}







export function CapabilityGrowthCard(

    {
        growth
    }:Props

){



    return (


        <article


            style={{


                border:
                "1px solid #555",


                padding:
                "12px",


                marginBottom:
                "10px",


                borderRadius:
                "10px",


                background:
                "#101010",


                color:
                "#fff"


            }}


        >



            <h3>

                🧬 {growth.capability}

            </h3>



            <p>

                Learning:

                {" "}

                {growth.learning}

            </p>



            <p>

                Cycle:

                {" "}

                {growth.cycle}

            </p>



            <p>

                Improvement:

                {" "}

                +{growth.improvement}%

            </p>



        </article>


    );


}