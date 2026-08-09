import type {

    ReactNode

}
from "react";


import type {

    MysticOSSpatialZoneContract

}
from "../contracts/MysticOSSpatialZoneContract";



interface Props {


    zone:

        MysticOSSpatialZoneContract;



    children:

        ReactNode;


}



export function MysticOSSpatialZone({

    zone,

    children

}:Props){



    return (


        <section


            data-zone-id={zone.id}



            style={{


                position:"relative",


                width:"100%",


                minHeight:"360px",


                display:"flex",


                justifyContent:"center",


                alignItems:"center",



                borderRadius:"32px",



                background:

                `
                radial-gradient(
                    circle,
                    rgba(255,215,0,0.08),
                    transparent 70%
                )
                `



            }}


        >


            {children}


        </section>


    );


}