import type {

    ReactNode

}
from "react";


import {

    MYSTIC_SPATIAL_THEME

}
from "../theme/MysticSpatialTheme";



interface Props {


    title:

        string;



    icon?:

        string;



    children:

        ReactNode;

}



export function MysticInfoCard({

    title,

    icon,

    children

}:Props){



    return (

        <section


            style={{


                background:

                    MYSTIC_SPATIAL_THEME.panel,



                border:

                    `1px solid ${MYSTIC_SPATIAL_THEME.border}`,



                borderRadius:

                    MYSTIC_SPATIAL_THEME.radius,



                padding:

                    "20px"



            }}

        >

            <h3>


                {icon} {title}


            </h3>


            {children}


        </section>

    );

}