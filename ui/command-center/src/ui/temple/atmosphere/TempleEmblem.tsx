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

}: Props){


    if(!emblem.enabled){

        return null;

    }



    const size =

        emblem.scale === "LARGE"

        ?

        "120px"

        :

        emblem.scale === "MEDIUM"

        ?

        "100px"

        :

        "70px";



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
                    "42px",


                boxShadow:

                `
                0 0 30px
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