import type {

    ReactNode

}
from "react";


import type {

    TempleAtmosphereContract

}
from "../contracts/TempleAtmosphereContract";



interface Props {


    atmosphere:

        TempleAtmosphereContract;



    children:

        ReactNode;


}



export function TempleAtmosphere({

    atmosphere,

    children

}:Props){



    return (


        <div


            data-atmosphere={

                atmosphere.mode

            }



            style={{

    display:"flex",
            flex:"1",
            minHeight:0,
            position:"relative",

    width:"100%",

    

                height:"auto",

    

    overflow:"hidden",

    background:

                `
                radial-gradient(
                    circle at center,
                    rgba(
                        255,
                        215,
                        0,
                        ${atmosphere.intensity}
                    ),
                    transparent 55%
                )
                `,



                transition:

                    "all 2s ease"



            }}



        >


            {children}


        </div>


    );

}








