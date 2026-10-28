// src/components/intelligence/evolution/CapabilityNodeCard.tsx


export interface CapabilityNode {


    id:string;


    name:string;


    level:number;


    growth:number;


    category:string;


}







interface Props {


    capability:CapabilityNode;


}







export function CapabilityNodeCard(

    {
        capability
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
                "#111",


                color:
                "#fff"


            }}


        >



            <h3>

                🧬 {capability.name}

            </h3>



            <p>

                Category:

                {" "}

                {capability.category}

            </p>



            <p>

                Level:

                {" "}

                {capability.level}

            </p>



            <p>

                Growth:

                {" +"}

                {capability.growth}%

            </p>



        </article>


    );


}