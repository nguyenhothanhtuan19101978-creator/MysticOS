import type {

    TempleSpaceAnchorContract

}
from "../contracts/TempleSpaceAnchorContract";



interface Props {


    anchor:

        TempleSpaceAnchorContract;

}



export function TempleSpaceAnchor({

    anchor

}:Props){



    if(!anchor.enabled){

        return null;

    }



    return (

        <div


            data-space-anchor={

                anchor.id

            }


            style={{


                position:

                    "absolute",



                top:

                    "50%",



                left:

                    "50%",



                width:

                    `${anchor.radius * 100}px`,



                height:

                    `${anchor.radius * 100}px`,



                transform:

                    "translate(-50%, -50%)",



                borderRadius:

                    "50%",



                pointerEvents:

                    "none"

            }}

        />

    );

}