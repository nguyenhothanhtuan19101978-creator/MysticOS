import type {

    TempleEmblemContract

}
from "../contracts/TempleEmblemContract";



interface Props {


    emblem:

        TempleEmblemContract;

}



export function TempleEmblem({

    emblem

}:Props){



    if(!emblem.enabled){

        return null;

    }



    const size =

        emblem.scale === "LARGE"

        ?

        "220px"

        :

        emblem.scale === "MEDIUM"

        ?

        "140px"

        :

        "80px";



    return (

        <div

            data-emblem-position={
                emblem.position
            }


            style={{


                position:

                    "absolute",



                top:

                    "50%",



                left:

                    "50%",



                transform:

                    "translate(-50%, -50%)",



                width:

                    size,



                height:

                    size,



                display:

                    "flex",



                alignItems:

                    "center",



                justifyContent:

                    "center",



                borderRadius:

                    "50%",



                color:

                    `rgb(${emblem.color})`,



                fontSize:

                    "64px",



                boxShadow:

                    `
                    0 0 60px
                    rgba(
                        ${emblem.color},
                        ${emblem.intensity}
                    )
                    `

            }}

        >

            {emblem.symbol}

        </div>

    );

}